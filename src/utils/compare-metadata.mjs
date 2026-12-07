const timeFields = new Set([
  'datetimeoriginal', 'datetimedigitized', 'datetime', 'createdate', 'modifydate',
  'offsettime', 'offsettimeoriginal', 'offsettimedigitized', 'subsectimeoriginal',
  'datecreated', 'timecreated', 'digitalcreationdate', 'digitalcreationtime',
]);
const textFields = new Set([
  'artist', 'copyright', 'creator', 'author', 'byline', 'bylinetitle',
  'imagedescription', 'description', 'title', 'headline', 'subject', 'keywords',
  'usercomment', 'comment', 'credit', 'contact', 'rights', 'ownername', 'cameraownername',
  'caption', 'captionabstract', 'objectname', 'specialinstructions', 'writereditor',
  'sourcename', 'source', 'originaltransmissionreference',
  'localcaption', 'writer', 'copyrightnotice', 'documentnotes', 'documenthistory',
]);

export function metadataGroup(field) {
  const name = field.replace(/[^a-z0-9]/gi, '').toLowerCase();
  if (/^(gps|latitude|longitude|location|sublocation|contentlocation)/.test(name)
    || ['city', 'state', 'province', 'country', 'countrycode'].includes(name)) return 'location';
  if (/serialnumber|serialid/.test(name) || ['ownername', 'cameraownername', 'ownerid', 'documentid', 'masterdocumentid', 'shortdocumentid', 'uniquedocumentid'].includes(name)) return 'identifiers';
  if (timeFields.has(name)) return 'time';
  if (textFields.has(name)) return 'text';
  return 'other';
}

const hasValue = (data, key) => Object.hasOwn(data, key) && data[key] !== undefined && data[key] !== null;
const display = (value) => typeof value === 'string' ? value : JSON.stringify(value);

/** Compare the reader's merged fields, never infer file-wide absence or anonymity. */
export function compareMetadata(before, after) {
  if (before == null || after == null) return null;
  const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])].sort();
  const rows = keys.filter((key) => hasValue(before, key) || hasValue(after, key)).map((key) => {
    const beforePresent = hasValue(before, key);
    const afterPresent = hasValue(after, key);
    const beforeValue = beforePresent ? display(before[key]) : null;
    const afterValue = afterPresent ? display(after[key]) : null;
    const status = !beforePresent ? 'added' : !afterPresent ? 'removed'
      : beforeValue === afterValue ? 'unchanged' : 'changed';
    return { key, group: metadataGroup(key), status, beforePresent, afterPresent, beforeValue, afterValue };
  });
  const counts = { removed: 0, changed: 0, added: 0, unchanged: 0 };
  for (const row of rows) counts[row.status]++;
  return {
    rows, counts,
    presentInCopy: rows.filter((row) => row.afterPresent && row.group !== 'other'),
  };
}
