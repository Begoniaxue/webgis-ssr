import device from './device'
import map from './map'

export default function (ctx, inject) {
  const api = {
    device: device(ctx),
    map: map(ctx)
  }
  inject('api', api)
}
