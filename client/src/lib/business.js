// Public FitZone contact details. Edit here to update the site everywhere.
const MAP_QUERY = 'Harbansh Nagar, Opp. Rapid Metro Pillar 540, Meerut Road, Ghaziabad 201001'

export const BUSINESS = {
  phones: [
    { label: '+91-9953805627', tel: '+919953805627' },
  ],
  addressLines: ['Harbansh Nagar, Opp. Rapid Metro Pillar - 540,', 'Meerut Road, Ghaziabad - 201001'],
  hours: [
    ['Monday – Saturday', '5:00 AM – 10:00 PM'],
    ['Sunday', '7:00 AM – 12:00 PM'],
  ],
  mapEmbedUrl: `https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=16&output=embed`,
  mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`,
  directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(MAP_QUERY)}`,
}
