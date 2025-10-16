// A1 scope: support only text/plain

export function mediaTypeOf(contentType = '') {
  const [type] = String(contentType).split(';');
  return type.trim().toLowerCase();
}

export function isSupportedType(contentType = '') {
  return mediaTypeOf(contentType) === 'text/plain';
}
