const fs = require('fs');
const path = require('path');

const API_KEY = 'FC967CB2-93C8-417E-A89A-1AA7756ED816';

async function tryDownload() {
  // Try sample data first (doesn't require approval)
  const sampleUrl = 'https://www.aihub.or.kr/aihubdata/data/view.do?currMenu=115&topMenu=100&dataSetSn=71718';
  
  // Try to get the page and find sample download link
  const pageRes = await fetch(sampleUrl);
  const html = await pageRes.text();
  
  // Look for fileSn references (sample data file IDs)
  const fileSnMatches = html.match(/fileSn=(\d+)/g);
  if (fileSnMatches) {
    console.log('Found file references:', [...new Set(fileSnMatches)]);
  }
  
  // Look for download URLs
  const downMatches = html.match(/\/file\/down\.do[^"']*/g);
  if (downMatches) {
    console.log('Found download URLs:', [...new Set(downMatches)]);
  }
  
  // Try the sample data download
  const sampleFiles = [21427, 21428]; // from the page metadata
  for (const fileSn of sampleFiles) {
    const url = `https://www.aihub.or.kr/file/down.do?fileSn=${fileSn}&dataMnlFileSn=${fileSn}&dataSetSn=71718`;
    console.log(`\nTrying: ${url}`);
    try {
      const r = await fetch(url, {
        headers: { 'Cookie': `aihubapikey=${API_KEY}` },
        redirect: 'follow'
      });
      console.log(`Status: ${r.status}, Type: ${r.headers.get('content-type')}, Size: ${r.headers.get('content-length')}`);
      if (r.status === 200 && r.headers.get('content-type')?.includes('application')) {
        const buf = await r.arrayBuffer();
        const outPath = path.join(__dirname, `../data/aihub-sample-${fileSn}`);
        fs.writeFileSync(outPath, Buffer.from(buf));
        console.log(`Saved: ${outPath} (${buf.byteLength} bytes)`);
      } else {
        const text = await r.text();
        console.log('Response:', text.substring(0, 200));
      }
    } catch (e) {
      console.error('Error:', e.message);
    }
  }
  
  // Try sample data download with different endpoint
  console.log('\n--- Trying direct API download ---');
  const directUrl = `https://api.aihub.or.kr/down/0.6/dataset.do`;
  const params = new URLSearchParams({
    datasetkey: '71718',
    aihubapikey: API_KEY
  });
  try {
    const r = await fetch(`${directUrl}?${params}`);
    console.log(`Status: ${r.status}`);
    const t = await r.text();
    console.log(t.substring(0, 300));
  } catch (e) {
    console.error(e.message);
  }
}

tryDownload().catch(console.error);
