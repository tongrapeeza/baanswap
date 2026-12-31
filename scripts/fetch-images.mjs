import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const outRoot = join(process.cwd(), 'public', 'img')

const images = {
  properties: {
    'h01': 'photo-1600596542815-ffad4c1539a9',
    'h02': 'photo-1600585154340-be6161a56a0c',
    'h03': 'photo-1564013799919-ab600027ffc6',
    'h04': 'photo-1568605114967-8130f3a36994',
    'h05': 'photo-1570129477492-45c003edd2be',
    'h06': 'photo-1512917774080-9991f1c4c750',
    'h07': 'photo-1600047509807-ba8f99d2cdde',
    'h08': 'photo-1613490493576-7fde63acd811',
    'h09': 'photo-1580587771525-78b9dba3b914',
    'h10': 'photo-1600566753190-17f0baa2a6c3',
    'h11': 'photo-1600585154526-990dced4db0d',
    'h12': 'photo-1600585152915-d208bec867a1',
    'h13': 'photo-1600573472591-ee6b68d14c68',
    'h14': 'photo-1600607687939-ce8a6c25118c',
    'h15': 'photo-1600210492486-724fe5c67fb0',
    'h16': 'photo-1600607687920-4e2a09cf159d',
    'h17': 'photo-1600566753086-00f18fb6b3ea',
    'h18': 'photo-1600566752355-35792bedcfea',
    'h19': 'photo-1600573472550-8090b5e0745e',
    'h20': 'photo-1600585153490-76fb20a32601',
    'h21': 'photo-1600607688969-a5bfcd646154',
    'h22': 'photo-1600566753051-f0b89df2dd90',
    'h23': 'photo-1600566752229-250ed79470f8',
    'h25': 'photo-1600047509358-9dc75507daeb',
    'h26': 'photo-1600047508788-786f3865b4b9',
    'h28': 'photo-1600585154084-4e5fe7c39198',
    'h29': 'photo-1600607688960-e095ff83135c',
    'h30': 'photo-1582268611958-ebfd161ef9cf',
  },
  interiors: {
    'i01': 'photo-1600210491892-03d54c0aaf87',
    'i02': 'photo-1600563438938-a9a27216b4f5',
    'i03': 'photo-1600607687644-c7171b42498f',
    'i04': 'photo-1600607688066-890987f18a86',
    'i05': 'photo-1600210491369-e753d80a41f3',
    'i06': 'photo-1600210492493-0946911123ea',
    'i07': 'photo-1616486338812-3dadae4b4ace',
    'i08': 'photo-1615874959474-d609969a20ed',
    'i09': 'photo-1618221195710-dd6b41faaea6',
    'i10': 'photo-1615529182904-14819c35db37',
    'i11': 'photo-1616137466211-f939a420be84',
    'i12': 'photo-1493809842364-78817add7ffb',
    'i13': 'photo-1522708323590-d24dbb6b0267',
    'i14': 'photo-1560448204-e02f11c3d0e2',
    'i15': 'photo-1560185007-cde436f6a4d0',
    'i16': 'photo-1560185127-6ed189bf02f4',
    'i17': 'photo-1560184897-ae75f418493e',
    'i19': 'photo-1554995207-c18c203602cb',
    'i20': 'photo-1512918728675-ed5a9ecdebfd',
    'i21': 'photo-1616594039964-ae9021a400a0',
    'i22': 'photo-1613977257363-707ba9348227',
    'i23': 'photo-1613977257592-4871e5fcd7c4',
    'i24': 'photo-1613545325278-f24b0cae1224',
  },
  agents: {
    'a01': 'photo-1573496359142-b8d87734a5a2',
    'a02': 'photo-1560250097-0b93528c311a',
    'a03': 'photo-1580489944761-15a19d654956',
    'a04': 'photo-1507003211169-0a1dd7228f2d',
    'a05': 'photo-1494790108377-be9c29b29330',
    'a06': 'photo-1500648767791-00dcc994a43e',
    'a07': 'photo-1544005313-94ddf0286df2',
    'a08': 'photo-1556157382-97eda2d62296',
    'a09': 'photo-1568602471122-7832951cc4c5',
    'a10': 'photo-1534528741775-53994a69daeb',
  },
  blog: {
    'b01': 'photo-1560518883-ce09059eeffa',
    'b02': 'photo-1554224155-6726b3ff858f',
    'b03': 'photo-1460317442991-0ec209397118',
    'b04': 'photo-1449844908441-8829872d2607',
    'b05': 'photo-1560520653-9e0e4c89eb11',
  },
}

let failed = 0
for (const [group, list] of Object.entries(images)) {
  const dir = join(outRoot, group)
  await mkdir(dir, { recursive: true })
  const entries = Object.entries(list)
  for (let offset = 0; offset < entries.length; offset += 5) {
    const batch = entries.slice(offset, offset + 5)
    await Promise.all(batch.map(async ([name, id]) => {
      const url = `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1100&q=78`
      try {
        const res = await fetch(url)
        if (!res.ok) {
          failed++
          console.log(`FAIL ${group}/${name}.jpg -> ${res.status}`)
          return
        }
        const type = res.headers.get('content-type') || ''
        if (!type.startsWith('image/')) {
          failed++
          console.log(`FAIL ${group}/${name}.jpg -> not image (${type})`)
          return
        }
        const buf = Buffer.from(await res.arrayBuffer())
        await writeFile(join(dir, `${name}.jpg`), buf)
        console.log(`OK   ${group}/${name}.jpg ${(buf.length / 1024).toFixed(0)}KB`)
      } catch (error) {
        failed++
        console.log(`FAIL ${group}/${name}.jpg -> ${error.message}`)
      }
    }))
  }
}
console.log(`DONE failed=${failed}`)
