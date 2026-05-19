const express = require('express')
const bodyParser = require('body-parser')
const cors = require('cors')
const { mockDevices, mockLayers } = require('../mock/data')

const app = express()
const PORT = 3001

app.use(cors())
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))

const successResponse = (data, message = 'success') => ({
  code: 200,
  message,
  data
})

app.get('/map/markers', (req, res) => {
  const { type, status } = req.query
  let markers = [...mockDevices]
  if (type) {
    markers = markers.filter(m => m.typeCode === type)
  }
  if (status) {
    markers = markers.filter(m => m.status === status)
  }
  res.json(successResponse(markers))
})

app.get('/map/layers', (req, res) => {
  res.json(successResponse(mockLayers))
})

app.get('/map/search', (req, res) => {
  const { keyword } = req.query
  if (!keyword) {
    return res.json(successResponse([]))
  }
  const results = mockDevices.filter(m =>
    m.name.includes(keyword) ||
    m.address.includes(keyword) ||
    m.type.includes(keyword)
  )
  res.json(successResponse(results))
})

app.get('/map/reverse', (req, res) => {
  const { lng, lat } = req.query
  res.json(successResponse({
    lng: parseFloat(lng),
    lat: parseFloat(lat),
    address: `北京市朝阳区附近区域 (${lng}, ${lat})`,
    province: '北京市',
    city: '北京市',
    district: '朝阳区'
  }))
})

app.get('/device/list', (req, res) => {
  const { page = 1, pageSize = 10, keyword, type, status } = req.query
  let list = [...mockDevices]

  if (keyword) {
    list = list.filter(d =>
      d.name.includes(keyword) ||
      d.address.includes(keyword)
    )
  }
  if (type) {
    list = list.filter(d => d.typeCode === type)
  }
  if (status) {
    list = list.filter(d => d.status === status)
  }

  const total = list.length
  const start = (page - 1) * pageSize
  const end = start + parseInt(pageSize)
  const pageData = list.slice(start, end)

  res.json(successResponse({
    list: pageData,
    total,
    page: parseInt(page),
    pageSize: parseInt(pageSize)
  }))
})

app.get('/device/detail/:id', (req, res) => {
  const { id } = req.params
  const device = mockDevices.find(d => d.id === parseInt(id))
  if (!device) {
    return res.json({ code: 404, message: '设备不存在', data: null })
  }
  res.json(successResponse(device))
})

app.post('/device/create', (req, res) => {
  const data = req.body
  const newId = mockDevices.length + 1
  const newDevice = {
    id: newId,
    ...data,
    installTime: new Date().toISOString().split('T')[0],
    lastUpdate: new Date().toISOString().replace('T', ' ').substring(0, 19)
  }
  mockDevices.push(newDevice)
  res.json(successResponse(newDevice, '创建成功'))
})

app.put('/device/update/:id', (req, res) => {
  const { id } = req.params
  const index = mockDevices.findIndex(d => d.id === parseInt(id))
  if (index === -1) {
    return res.json({ code: 404, message: '设备不存在', data: null })
  }
  mockDevices[index] = { ...mockDevices[index], ...req.body }
  res.json(successResponse(mockDevices[index], '更新成功'))
})

app.delete('/device/delete/:id', (req, res) => {
  const { id } = req.params
  const index = mockDevices.findIndex(d => d.id === parseInt(id))
  if (index === -1) {
    return res.json({ code: 404, message: '设备不存在', data: null })
  }
  mockDevices.splice(index, 1)
  res.json(successResponse(null, '删除成功'))
})

app.listen(PORT, () => {
  console.log(`Mock API server running at http://localhost:${PORT}`)
})
