import { useCallback, useMemo } from 'react'
import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet'
import type { Layer, LeafletMouseEvent, Path } from 'leaflet'
import type { Feature, FeatureCollection, Polygon } from 'geojson'
import 'leaflet/dist/leaflet.css'

import { useUniversity } from '@/context/UniversityContext'
import type { BuildingData } from '@/store/api/apiSlice'

export interface BuildingProperties {
  id: string
  name: string
  shortName: string
  vendingMachines: number
}

interface CampusMapProps {
  buildings: BuildingData[]
  onBuildingClick: (building: BuildingProperties) => void
}

export default function CampusMap({ buildings, onBuildingClick }: CampusMapProps) {
  const uni = useUniversity()

  // Dynamic styles from university theme
  const BUILDING_STYLE = useMemo(() => ({
    color: uni.primaryColor,
    weight: 2,
    fillColor: uni.primaryColor,
    fillOpacity: 0.25,
    opacity: 0.8,
  }), [uni.primaryColor])

  const BUILDING_HOVER_STYLE = useMemo(() => ({
    fillOpacity: 0.5,
    weight: 3,
    color: uni.primaryDark,
  }), [uni.primaryDark])

  // Convert API BuildingData[] to GeoJSON FeatureCollection
  const geoJSON: FeatureCollection<Polygon, BuildingProperties> = useMemo(() => ({
    type: 'FeatureCollection',
    features: buildings
      .filter((b) => b.geoPolygon)
      .map((b) => ({
        type: 'Feature' as const,
        properties: {
          id: b.id,
          name: b.name,
          shortName: b.shortName,
          vendingMachines: b.vendingMachines,
        },
        geometry: b.geoPolygon as Polygon,
      })),
  }), [buildings])

  const onEachFeature = useCallback(
    (feature: Feature<Polygon, BuildingProperties>, layer: Layer) => {
      const props = feature.properties

      layer.bindTooltip(
        `<div style="text-align:center">
          <strong>${props.name}</strong><br/>
          <span style="color:#6B7280;font-size:0.75rem">
            ${props.vendingMachines} vending machine${props.vendingMachines !== 1 ? 's' : ''}
          </span>
        </div>`,
        {
          sticky: true,
          direction: 'top',
          offset: [0, -10],
          className: 'building-tooltip',
        }
      )

      layer.on({
        mouseover: (e: LeafletMouseEvent) => {
          const target = e.target as Path
          target.setStyle(BUILDING_HOVER_STYLE)
          target.bringToFront()
        },
        mouseout: (e: LeafletMouseEvent) => {
          const target = e.target as Path
          target.setStyle(BUILDING_STYLE)
        },
        click: () => {
          onBuildingClick(props)
        },
      })
    },
    [onBuildingClick, BUILDING_STYLE, BUILDING_HOVER_STYLE]
  )

  const center: [number, number] = [uni.campusLat, uni.campusLng]

  return (
    <MapContainer
      key={`${uni.id}-${uni.campusLat}-${uni.campusLng}`}
      center={center}
      zoom={uni.campusZoom}
      className="h-full w-full"
      zoomControl={true}
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {geoJSON.features.length > 0 && (
        <GeoJSON
          key={`buildings-${uni.id}-${geoJSON.features.length}`}
          data={geoJSON}
          style={() => BUILDING_STYLE}
          onEachFeature={onEachFeature}
        />
      )}
    </MapContainer>
  )
}
