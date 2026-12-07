export function updateGps(gps, key, input) {
  const latitude = key === 'GPSLatitude';
  const valueTag = latitude ? 2 : 4;
  const refTag = latitude ? 1 : 3;
  const result = { ...gps };
  if (!input.trim()) {
    delete result[valueTag];
    delete result[refTag];
    return result;
  }
  const value = Number(input);
  if (!Number.isFinite(value) || Math.abs(value) > (latitude ? 90 : 180)) {
    throw new RangeError('Invalid GPS coordinate');
  }
  const seconds = Math.round(Math.abs(value) * 3600 * 1000000);
  const degrees = Math.floor(seconds / 3600000000);
  const remainder = seconds - degrees * 3600000000;
  const minutes = Math.floor(remainder / 60000000);
  result[valueTag] = [[degrees, 1], [minutes, 1], [remainder - minutes * 60000000, 1000000]];
  result[refTag] = latitude ? (value < 0 ? 'S' : 'N') : (value < 0 ? 'W' : 'E');
  return result;
}
