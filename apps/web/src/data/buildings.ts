import type { FeatureCollection, Polygon } from 'geojson'

export interface BuildingProperties {
  id: string
  name: string
  shortName: string
  vendingMachines: number
}

/**
 * Mock GeoJSON for UMD College Park campus buildings.
 * Coordinates are real-ish polygons around actual UMD building locations.
 * Each building has a vending machine count (mock data).
 */
export const buildingsGeoJSON: FeatureCollection<Polygon, BuildingProperties> = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {
        id: 'mckeldin',
        name: 'McKeldin Library',
        shortName: 'McKeldin',
        vendingMachines: 3,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-76.9457, 38.9860],
          [-76.9447, 38.9860],
          [-76.9447, 38.9852],
          [-76.9457, 38.9852],
          [-76.9457, 38.9860],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'stamp',
        name: 'Adele H. Stamp Student Union',
        shortName: 'Stamp',
        vendingMachines: 5,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-76.9449, 38.9883],
          [-76.9439, 38.9883],
          [-76.9439, 38.9876],
          [-76.9449, 38.9876],
          [-76.9449, 38.9883],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'iribe',
        name: 'Brendan Iribe Center for Computer Science',
        shortName: 'Iribe Center',
        vendingMachines: 4,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-76.9370, 38.9891],
          [-76.9360, 38.9891],
          [-76.9360, 38.9884],
          [-76.9370, 38.9884],
          [-76.9370, 38.9891],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'eppley',
        name: 'Eppley Recreation Center',
        shortName: 'Eppley Rec',
        vendingMachines: 2,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-76.9445, 38.9930],
          [-76.9433, 38.9930],
          [-76.9433, 38.9922],
          [-76.9445, 38.9922],
          [-76.9445, 38.9930],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'kim',
        name: 'A. James Clark Hall (Kim Building)',
        shortName: 'Kim / Clark Hall',
        vendingMachines: 3,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-76.9410, 38.9901],
          [-76.9398, 38.9901],
          [-76.9398, 38.9894],
          [-76.9410, 38.9894],
          [-76.9410, 38.9901],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'south-campus-dining',
        name: 'South Campus Dining Hall',
        shortName: '251 North',
        vendingMachines: 6,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-76.9467, 38.9913],
          [-76.9455, 38.9913],
          [-76.9455, 38.9906],
          [-76.9467, 38.9906],
          [-76.9467, 38.9913],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'xfinity',
        name: 'XFINITY Center',
        shortName: 'XFINITY',
        vendingMachines: 4,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-76.9425, 38.9955],
          [-76.9410, 38.9955],
          [-76.9410, 38.9942],
          [-76.9425, 38.9942],
          [-76.9425, 38.9955],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'hornbake',
        name: 'Hornbake Library',
        shortName: 'Hornbake',
        vendingMachines: 2,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-76.9440, 38.9867],
          [-76.9430, 38.9867],
          [-76.9430, 38.9861],
          [-76.9440, 38.9861],
          [-76.9440, 38.9867],
        ]],
      },
    },
  ],
}

/** UMD College Park campus center coordinates */
export const UMD_CENTER: [number, number] = [38.9897, -76.9426]
export const UMD_ZOOM = 16
