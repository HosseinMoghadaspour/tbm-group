import { deflateRawSync } from 'node:zlib'

export type PresentationSlide = {
  title: string
  subtitle?: string
  bullets: string[]
  notes?: string
}

export type PresentationLocale = 'fa' | 'en' | 'ar'

function xml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function crc32(buffer: Buffer): number {
  let crc = 0xffffffff
  for (const byte of buffer) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}

type ZipFile = { name: string; data: Buffer }

function createZip(files: ZipFile[]): Buffer {
  const localParts: Buffer[] = []
  const centralParts: Buffer[] = []
  let offset = 0

  for (const file of files) {
    const name = Buffer.from(file.name, 'utf8')
    const compressed = deflateRawSync(file.data)
    const checksum = crc32(file.data)

    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0x0800, 6)
    local.writeUInt16LE(8, 8)
    local.writeUInt16LE(0, 10)
    local.writeUInt16LE(0, 12)
    local.writeUInt32LE(checksum, 14)
    local.writeUInt32LE(compressed.length, 18)
    local.writeUInt32LE(file.data.length, 22)
    local.writeUInt16LE(name.length, 26)
    local.writeUInt16LE(0, 28)
    localParts.push(local, name, compressed)

    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(20, 4)
    central.writeUInt16LE(20, 6)
    central.writeUInt16LE(0x0800, 8)
    central.writeUInt16LE(8, 10)
    central.writeUInt16LE(0, 12)
    central.writeUInt16LE(0, 14)
    central.writeUInt32LE(checksum, 16)
    central.writeUInt32LE(compressed.length, 20)
    central.writeUInt32LE(file.data.length, 24)
    central.writeUInt16LE(name.length, 28)
    central.writeUInt16LE(0, 30)
    central.writeUInt16LE(0, 32)
    central.writeUInt16LE(0, 34)
    central.writeUInt16LE(0, 36)
    central.writeUInt32LE(0, 38)
    central.writeUInt32LE(offset, 42)
    centralParts.push(central, name)

    offset += local.length + name.length + compressed.length
  }

  const centralDirectory = Buffer.concat(centralParts)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(0, 4)
  end.writeUInt16LE(0, 6)
  end.writeUInt16LE(files.length, 8)
  end.writeUInt16LE(files.length, 10)
  end.writeUInt32LE(centralDirectory.length, 12)
  end.writeUInt32LE(offset, 16)
  end.writeUInt16LE(0, 20)

  return Buffer.concat([...localParts, centralDirectory, end])
}

function groupShapeTree(): string {
  return (
    '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>' +
    '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/>' +
    '<a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'
  )
}

function paragraph(
  text: string,
  locale: PresentationLocale,
  options: { size?: number; color?: string; bold?: boolean; bullet?: boolean } = {},
): string {
  const rtl = locale !== 'en'
  const align = rtl ? 'r' : 'l'
  const lang = locale === 'fa' ? 'fa-IR' : locale === 'ar' ? 'ar' : 'en-US'
  const size = options.size || 2000
  const color = options.color || 'F3F6F8'
  const bold = options.bold ? ' b="1"' : ''
  const bullet = options.bullet
    ? '<a:buChar char="•"/>'
    : '<a:buNone/>'

  return (
    '<a:p><a:pPr algn="' + align + '" rtl="' + (rtl ? '1' : '0') + '">' + bullet + '</a:pPr>' +
    '<a:r><a:rPr lang="' + lang + '" sz="' + size + '"' + bold + ' dirty="0">' +
    '<a:solidFill><a:srgbClr val="' + color + '"/></a:solidFill>' +
    '<a:latin typeface="Cairo"/><a:ea typeface="Cairo"/><a:cs typeface="Cairo"/>' +
    '</a:rPr><a:t xml:space="preserve">' + xml(text) + '</a:t></a:r>' +
    '<a:endParaRPr lang="' + lang + '"/></a:p>'
  )
}

function textShape(
  id: number,
  name: string,
  x: number,
  y: number,
  w: number,
  h: number,
  content: string,
  fill?: string,
  radius = false,
): string {
  const fillXml = fill
    ? '<a:solidFill><a:srgbClr val="' + fill + '"/></a:solidFill>'
    : '<a:noFill/>'
  const geometry = radius ? 'roundRect' : 'rect'

  return (
    '<p:sp><p:nvSpPr><p:cNvPr id="' + id + '" name="' + xml(name) + '"/>' +
    '<p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr>' +
    '<a:xfrm><a:off x="' + x + '" y="' + y + '"/><a:ext cx="' + w + '" cy="' + h + '"/></a:xfrm>' +
    '<a:prstGeom prst="' + geometry + '"><a:avLst/></a:prstGeom>' + fillXml +
    '<a:ln><a:noFill/></a:ln></p:spPr>' +
    '<p:txBody><a:bodyPr wrap="square" rtlCol="1" lIns="180000" rIns="180000" tIns="90000" bIns="90000"><a:spAutoFit/></a:bodyPr>' +
    '<a:lstStyle/>' + content + '</p:txBody></p:sp>'
  )
}

function accentShape(id: number, x: number, y: number, w: number, h: number, color: string): string {
  return (
    '<p:sp><p:nvSpPr><p:cNvPr id="' + id + '" name="Accent"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>' +
    '<p:spPr><a:xfrm><a:off x="' + x + '" y="' + y + '"/><a:ext cx="' + w + '" cy="' + h + '"/></a:xfrm>' +
    '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="' + color + '"/></a:solidFill>' +
    '<a:ln><a:noFill/></a:ln></p:spPr></p:sp>'
  )
}

function slideXml(slide: PresentationSlide, locale: PresentationLocale, index: number): string {
  const rtl = locale !== 'en'
  const titleSize = index === 0 ? 3400 : 2700
  const titleX = 700000
  const titleW = 10_500_000
  const title = textShape(
    2,
    'Slide title',
    titleX,
    680000,
    titleW,
    1_100_000,
    paragraph(slide.title, locale, { size: titleSize, bold: true, color: 'F2D39A' }),
  )
  const subtitle = slide.subtitle
    ? textShape(
        3,
        'Slide subtitle',
        titleX,
        1_700_000,
        titleW,
        760000,
        paragraph(slide.subtitle, locale, { size: 1700, color: 'C8D6E0' }),
      )
    : ''

  const bullets = (slide.bullets || []).slice(0, 6).map((item) => item.trim()).filter(Boolean)
  const bodyParagraphs = [
    ...bullets.map((item) => paragraph(item, locale, { size: 2000, color: 'EDF2F5', bullet: true })),
    ...(slide.notes ? [paragraph(
      (locale === 'fa' ? 'یادداشت ارائه: ' : locale === 'ar' ? 'ملاحظات العرض: ' : 'Speaker notes: ') + slide.notes,
      locale,
      { size: 1100, color: 'B7C7D2' },
    )] : []),
  ].join('')
  const body = textShape(
    4,
    'Slide content',
    titleX,
    slide.subtitle ? 2_450_000 : 1_950_000,
    titleW,
    3_700_000,
    bodyParagraphs || paragraph(' ', locale),
    '102F48',
    true,
  )
  const footer = textShape(
    5,
    'Footer',
    700000,
    6_250_000,
    titleW,
    400000,
    paragraph(String(index + 1).padStart(2, '0'), locale, { size: 1100, color: 'D9B978', bold: true }),
  )
  const accentX = rtl ? 11_500_000 : 700000
  const content =
    accentShape(6, accentX, 420000, 1_100_000, 65000, 'D4AA67') +
    title +
    subtitle +
    body +
    footer

  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
    'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">' +
    '<p:cSld name="TBM Slide"><p:bg><p:bgPr><a:solidFill><a:srgbClr val="081D30"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>' +
    '<p:spTree>' + groupShapeTree() + content + '</p:spTree></p:cSld>' +
    '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>'
  )
}

function contentTypes(slideCount: number): string {
  const slideOverrides = Array.from({ length: slideCount }, (_, index) =>
    '<Override PartName="/ppt/slides/slide' + (index + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>',
  ).join('')

  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>' +
    '<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>' +
    '<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>' +
    '<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>' +
    slideOverrides +
    '</Types>'
  )
}

function presentationXml(slideCount: number): string {
  const ids = Array.from({ length: slideCount }, (_, index) =>
    '<p:sldId id="' + (256 + index) + '" r:id="rId' + (index + 2) + '"/>',
  ).join('')

  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
    'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">' +
    '<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>' +
    '<p:sldIdLst>' + ids + '</p:sldIdLst>' +
    '<p:sldSz cx="12192000" cy="6858000" type="screen16x9"/>' +
    '<p:notesSz cx="6858000" cy="9144000"/>' +
    '<p:defaultTextStyle><a:defPPr><a:defRPr lang="en-US"/></a:defPPr></p:defaultTextStyle>' +
    '</p:presentation>'
  )
}

function presentationRelationships(slideCount: number): string {
  const slides = Array.from({ length: slideCount }, (_, index) =>
    '<Relationship Id="rId' + (index + 2) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide' + (index + 1) + '.xml"/>',
  ).join('')

  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>' +
    slides +
    '</Relationships>'
  )
}

function masterXml(): string {
  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
    'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">' +
    '<p:cSld><p:spTree>' + groupShapeTree() + '</p:spTree></p:cSld>' +
    '<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>' +
    '<p:sldLayoutIdLst><p:sldLayoutId id="1" r:id="rId1"/></p:sldLayoutIdLst>' +
    '<p:txStyles><p:titleStyle/><p:bodyStyle/><p:otherStyle/></p:txStyles>' +
    '</p:sldMaster>'
  )
}

function layoutXml(): string {
  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
    'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank" preserve="1">' +
    '<p:cSld name="Blank"><p:spTree>' + groupShapeTree() + '</p:spTree></p:cSld>' +
    '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>'
  )
}

function themeXml(): string {
  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="TBM Editorial">' +
    '<a:themeElements><a:clrScheme name="TBM">' +
    '<a:dk1><a:srgbClr val="081D30"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1>' +
    '<a:dk2><a:srgbClr val="102F48"/></a:dk2><a:lt2><a:srgbClr val="F4F6F8"/></a:lt2>' +
    '<a:accent1><a:srgbClr val="D4AA67"/></a:accent1><a:accent2><a:srgbClr val="1C526F"/></a:accent2>' +
    '<a:accent3><a:srgbClr val="6D8799"/></a:accent3><a:accent4><a:srgbClr val="E7D7B7"/></a:accent4>' +
    '<a:accent5><a:srgbClr val="8EA2B1"/></a:accent5><a:accent6><a:srgbClr val="A77D42"/></a:accent6>' +
    '<a:hlink><a:srgbClr val="9CC8E5"/></a:hlink><a:folHlink><a:srgbClr val="BDA7CF"/></a:folHlink>' +
    '</a:clrScheme><a:fontScheme name="Cairo"><a:majorFont><a:latin typeface="Cairo"/><a:ea typeface="Cairo"/><a:cs typeface="Cairo"/></a:majorFont>' +
    '<a:minorFont><a:latin typeface="Cairo"/><a:ea typeface="Cairo"/><a:cs typeface="Cairo"/></a:minorFont></a:fontScheme>' +
    '<a:fmtScheme name="TBM"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst>' +
    '<a:lnStyleLst><a:ln w="6350"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst>' +
    '<a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst>' +
    '<a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst>' +
    '</a:fmtScheme></a:themeElements></a:theme>'
  )
}

export function createPresentation(
  slides: PresentationSlide[],
  locale: PresentationLocale,
): Buffer {
  const usableSlides = slides.slice(0, 12).filter((slide) => slide.title && slide.title.trim())
  if (!usableSlides.length) throw new Error('A presentation must contain at least one slide.')

  const files: ZipFile[] = [
    { name: '[Content_Types].xml', data: Buffer.from(contentTypes(usableSlides.length)) },
    {
      name: '_rels/.rels',
      data: Buffer.from(
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>' +
        '</Relationships>',
      ),
    },
    { name: 'ppt/presentation.xml', data: Buffer.from(presentationXml(usableSlides.length)) },
    { name: 'ppt/_rels/presentation.xml.rels', data: Buffer.from(presentationRelationships(usableSlides.length)) },
    { name: 'ppt/slideMasters/slideMaster1.xml', data: Buffer.from(masterXml()) },
    {
      name: 'ppt/slideMasters/_rels/slideMaster1.xml.rels',
      data: Buffer.from(
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>' +
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/>' +
        '</Relationships>',
      ),
    },
    { name: 'ppt/slideLayouts/slideLayout1.xml', data: Buffer.from(layoutXml()) },
    {
      name: 'ppt/slideLayouts/_rels/slideLayout1.xml.rels',
      data: Buffer.from(
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/>' +
        '</Relationships>',
      ),
    },
    { name: 'ppt/theme/theme1.xml', data: Buffer.from(themeXml()) },
  ]

  usableSlides.forEach((slide, index) => {
    files.push({
      name: 'ppt/slides/slide' + (index + 1) + '.xml',
      data: Buffer.from(slideXml(slide, locale, index)),
    })
    files.push({
      name: 'ppt/slides/_rels/slide' + (index + 1) + '.xml.rels',
      data: Buffer.from(
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>' +
        '</Relationships>',
      ),
    })
  })

  return createZip(files)
}
