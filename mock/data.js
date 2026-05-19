const generateMockDevices = () => {
  const deviceTypes = ['监控摄像头', '路灯控制', '环境监测', '交通信号', '消防设施', '充电桩']
  const statuses = ['online', 'offline', 'warning', 'error']
  const statusText = { online: '在线', offline: '离线', warning: '告警', error: '故障' }
  const baseLng = 116.397428
  const baseLat = 39.90923

  const devices = []
  for (let i = 1; i <= 50; i++) {
    const typeIndex = Math.floor(Math.random() * deviceTypes.length)
    const statusIndex = Math.floor(Math.random() * statuses.length)
    const lngOffset = (Math.random() - 0.5) * 0.2
    const latOffset = (Math.random() - 0.5) * 0.2

    devices.push({
      id: i,
      name: `${deviceTypes[typeIndex]}-${String(i).padStart(3, '0')}`,
      type: deviceTypes[typeIndex],
      typeCode: `type_${typeIndex + 1}`,
      status: statuses[statusIndex],
      statusText: statusText[statuses[statusIndex]],
      lng: parseFloat((baseLng + lngOffset).toFixed(6)),
      lat: parseFloat((baseLat + latOffset).toFixed(6)),
      address: `北京市朝阳区xxx街道${i}号`,
      description: `这是${deviceTypes[typeIndex]}设备，安装于2023年`,
      installTime: `2023-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
      lastUpdate: `2024-05-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')} ${String(Math.floor(Math.random() * 24)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:00`,
      manufacturer: ['华为', '海康威视', '大华', '小米'][Math.floor(Math.random() * 4)],
      model: `MODEL-${String(i).padStart(4, '0')}`
    })
  }
  return devices
}

const mockDevices = generateMockDevices()

const mockLayers = [
  { id: 'standard', name: '标准地图', type: 'base', visible: true },
  { id: 'satellite', name: '卫星地图', type: 'base', visible: false },
  { id: 'roadnet', name: '路网图', type: 'base', visible: false },
  { id: 'marker', name: '点位标注', type: 'overlay', visible: true },
  { id: 'traffic', name: '交通图层', type: 'overlay', visible: false },
  { id: 'heatmap', name: '热力图', type: 'overlay', visible: false }
]

module.exports = {
  mockDevices,
  mockLayers
}
