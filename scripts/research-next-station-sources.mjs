import fs from 'node:fs/promises';

// Research only: nothing here adds a station to the published layer.
const items = [
  ['simcoe', 'd6d307f8d92d46f19b89514d85e9fe72', 'https://maps.simcoe.ca/arcgis/rest/services/Public/Operational_Layers_Dynamic/MapServer'],
  ['middlesex', 'fbc24860c2164bd2b165e66cccd503d9', 'https://services.arcgis.com/BnY3izA2Kwu6jVHq/arcgis/rest/services/Middlesex_County_Fire_District_Map/FeatureServer'],
  ['grey', 'b36d77fb4a8145eebc0ab1ff602b55bf', 'https://services1.arcgis.com/wE2uWQWlTTnVDgyt/arcgis/rest/services/Grey_County_Reference_Layers_-_Open_Data/FeatureServer'],
  ['bruce', '6afcadfa624145d280a4ac5c7478873d', 'https://maps.brucecounty.on.ca/arcgis/rest/services/public/emergency_services/MapServer'],
  ['renfrew', '4c4b614ec4564342822f8ad50ca4a8c4', 'https://services2.arcgis.com/vIya1nhxTJuEecY0/arcgis/rest/services/FireStations_CoR/FeatureServer'],
  ['sdg', 'b79682bd84454bf2b2c2fcd34c31736b', 'https://services5.arcgis.com/zEv9BLFdYq38maPG/arcgis/rest/services/SDG_POI_EmergencyServicesView/FeatureServer'],
  ['dufferin', 'b813b1ce1cbf4c3c983b224c825129f9', 'https://services5.arcgis.com/C0BEdgagVaXzcw0W/arcgis/rest/services/Fire_Stations/FeatureServer'],
];
const get = async url => {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
  const data = await response.json();
  if (data.error) throw new Error(`${url}: ${JSON.stringify(data.error)}`);
  return data;
};
const results = await Promise.allSettled(items.map(async ([key, item, url]) => {
  const [metadata, service] = await Promise.all([
    get(`https://www.arcgis.com/sharing/rest/content/items/${item}?f=json`),
    get(`${url}?f=json`),
  ]);
  await fs.writeFile(`data/station-sources/${key}-next-metadata.json`, JSON.stringify({ metadata, service }, null, 2) + '\n');
  return { key, item, url, title: metadata.title, owner: metadata.owner, licenseInfo: metadata.licenseInfo, accessInformation: metadata.accessInformation, layers: service.layers };
}));
const catalogue = results.map((result, index) => result.status === 'fulfilled' ? result.value : { key: items[index][0], error: String(result.reason) });
await fs.writeFile('data/station-expansion-next-catalogue.json', JSON.stringify(catalogue, null, 2) + '\n');
for (const record of catalogue) console.log(JSON.stringify(record));
