import { useEditorStore, type Lang } from './store'

export type { Lang }

// Every piece of interface text, in English and Bahasa Melayu.
// The Malay was written by a non-native speaker: have it checked before
// launch. Product, size and lighting names are keyed by their ids in
// lib/products.ts and lib/scene-options.ts.

const en = {
  // Shared
  openEditor: 'Open editor',
  replace: 'Replace',
  remove: 'Remove',
  resetPosition: 'Reset position',
  language: 'Language',

  // Landing
  heroTitle: 'See your product before it’s made',
  heroBody:
    'Put your logo on a tumbler or phone case and save a photo for your Shopee or TikTok Shop listing. No sign-up, and your images stay on your device.',
  makeMockup: 'Make a mockup',
  tryYourLogo: 'Try your logo',
  changeLogo: 'Change logo',
  removeLogo: 'Remove logo',
  pullToRefresh: 'Pull to refresh',
  releaseToRefresh: 'Release to refresh',
  refreshing: 'Refreshing…',
  startOver: 'Start over',
  startOverConfirm: 'Clear your logo, text, model and settings?',
  cancel: 'Cancel',
  clear: 'Clear',
  madeWithRupa: 'Made with Rupa',
  madeWithRupaBody:
    'Pick a product, add your logo, choose a colour and background, then download. These are real downloads from the editor, with a sample logo where yours would go.',
  showcase: {
    largeOffwhite: 'Off-white on studio grey',
    slimSage: 'Sage on a mint gradient',
    phoneCase: 'Full back print, three-quarter view',
    kidsPhoto: 'Dusty pink on your own photo',
    largeNavy: 'Navy with logo and shop name',
    miniSand: 'Sand on charcoal',
  },
  mockupAlt: 'mockup',
  questions: 'Questions',
  faqs: [
    {
      q: 'Is Rupa free?',
      a: 'Yes. Make as many mockups as you like and download them for free. Free downloads have a small “Made with Rupa” mark in the corner.',
    },
    {
      q: 'Is my logo uploaded anywhere?',
      a: 'No. Your logo, photos and 3D models stay in your browser, on your device. Rupa doesn’t have a server that receives them.',
    },
    {
      q: 'What files can I use?',
      a: 'Logos and photos: PNG, JPG or WebP. A PNG with a transparent background looks best on products. You can also bring your own 3D model as a .glb file.',
    },
    {
      q: 'What size are the photos?',
      a: 'Square (1:1) for Shopee, 4:5 for Instagram, or 9:16 for TikTok, 2048 pixels on the long side. Sharp enough for any listing.',
    },
    {
      q: 'Will my work be saved?',
      a: 'No. Every visit starts with a fresh design, and refreshing the page clears it. Download your photos before you leave.',
    },
  ],
  footerMeaning: 'Rupa means “appearance” in Malay.',
  openTheEditor: 'Open the editor',

  // Products
  products: { tumbler: 'Tumbler', phoneCase: 'Phone case' } as Record<string, string>,
  variants: {
    'mini-200': 'Mini 200ml',
    'kids-410': 'Kids 410ml',
    'slim-530': 'Slim 530ml',
    'large-950': 'Large 950ml',
    standard: 'Standard',
  } as Record<string, string>,
  yourModel3d: 'Your 3D model',
  sizeOf: (product: string) => `${product} size`,
  modelNotGlb: 'Use a .glb file. Most 3D apps, like Blender, can export one.',
  modelTooBig: (mb: number) => `That file is over ${mb} MB. Try exporting it smaller.`,

  // Editor sections and tabs
  tabs: { product: 'Product', design: 'Logo & text', style: 'Look' },
  editorSettings: 'Editor settings',
  sections: {
    product: 'Product',
    yourModel: 'Your model',
    colour: 'Colour',
    logo: 'Logo',
    logoPosition: 'Logo position',
    text: 'Text',
    lighting: 'Lighting',
    background: 'Background',
  },

  // Logo
  uploadLogo: 'Upload logo',
  logoFormats: 'PNG, JPG or WebP. Stays on your device.',
  logoWrongType: 'Use a PNG, JPG or WebP image.',
  yourLogo: 'Your logo',

  // Position sliders
  slider: {
    around: 'Around',
    upDown: 'Up and down',
    size: 'Size',
    rotate: 'Rotate',
    leftRight: 'Left and right',
    zoom: 'Zoom',
  },

  // Text
  textPlaceholder: 'Shop name or tagline',
  textAria: 'Text on the product',
  textStyle: 'Text style',
  fonts: { bold: 'Bold', serif: 'Serif', typewriter: 'Typewriter' },

  // Your model
  printArea: 'Print area',
  noPrint: 'No print',
  printAreaHint: 'The part your logo goes on. Name it “Label” or “Print” in your 3D app and it’s picked for you.',
  printStyle: 'Print style',
  printTypes: {
    place: { label: 'Place', hint: 'A logo you can move and resize, like on a shirt' },
    wrap: { label: 'Around', hint: 'Moves around a round product, like a tumbler' },
    full: { label: 'Cover', hint: 'Fills the whole print area, like a case back' },
  },
  printSide: 'Print side',
  sides: { 0: 'Front', 90: 'Right', 180: 'Back', 270: 'Left' } as Record<number, string>,
  colourParts: 'Parts that take the colour',
  openingModel: 'Opening your model…',
  modelFailed: 'This file couldn’t be opened as a 3D model. Try exporting it as .glb again.',

  // Look
  lighting: { studio: 'Studio', indoor: 'Soft indoor', outdoor: 'Outdoor' } as Record<string, string>,
  backgroundTypes: { solid: 'Solid', gradient: 'Gradient', photo: 'Photo', transparent: 'None' },
  changePhoto: 'Change photo',
  yourBackgroundPhoto: 'Your background photo',
  photoHint: 'A photo of your shop, a table or a shelf works well. It stays on your device.',
  transparentHint: 'The PNG has no background, so you can place the product on any photo or design.',

  // View
  views: { front: 'Front', threeQuarter: '¾', side: 'Side', back: 'Back', top: 'Top' },
  viewNames: { front: 'Front', threeQuarter: 'Three-quarter', side: 'Side', back: 'Back', top: 'Top' },
  viewAria: (name: string) => `${name} view`,
  turnLeft: 'Turn left',
  turnRight: 'Turn right',

  // Download
  photoSize: 'Photo size',
  downloadPng: 'Download PNG',
  fourAngles: '4 angles',
  saving: 'Saving…',
  savesAngles: (names: string) => `Saves ${names}`,
  sizeCaption: (w: number, h: number) => `${w} × ${h} px, with a small Rupa mark.`,
  saveFailed: 'Could not save the image. Try again.',
}

export type Dictionary = typeof en

const ms: Dictionary = {
  openEditor: 'Buka editor',
  replace: 'Tukar',
  remove: 'Buang',
  resetPosition: 'Set semula kedudukan',
  language: 'Bahasa',

  heroTitle: 'Lihat produk anda sebelum ia dibuat',
  heroBody:
    'Letak logo anda pada tumbler atau sarung telefon, kemudian simpan gambarnya untuk senarai produk Shopee atau TikTok Shop anda. Tak perlu daftar, dan gambar anda kekal dalam peranti anda.',
  makeMockup: 'Buat mockup',
  tryYourLogo: 'Cuba logo anda',
  changeLogo: 'Tukar logo',
  removeLogo: 'Buang logo',
  pullToRefresh: 'Tarik untuk muat semula',
  releaseToRefresh: 'Lepaskan untuk muat semula',
  refreshing: 'Memuat semula…',
  startOver: 'Mula semula',
  startOverConfirm: 'Padam logo, teks, model dan tetapan anda?',
  cancel: 'Batal',
  clear: 'Padam',
  madeWithRupa: 'Dibuat dengan Rupa',
  madeWithRupaBody:
    'Pilih produk, tambah logo anda, pilih warna dan latar belakang, kemudian muat turun. Ini gambar sebenar dari editor, dengan logo contoh di tempat logo anda.',
  showcase: {
    largeOffwhite: 'Putih gading, latar kelabu studio',
    slimSage: 'Hijau sage, latar gradien pudina',
    phoneCase: 'Cetakan penuh di belakang, pandangan serong',
    kidsPhoto: 'Merah jambu lembut, atas foto anda sendiri',
    largeNavy: 'Biru tua dengan logo dan nama kedai',
    miniSand: 'Warna pasir, latar arang',
  },
  mockupAlt: 'mockup',
  questions: 'Soalan lazim',
  faqs: [
    {
      q: 'Adakah Rupa percuma?',
      a: 'Ya. Buat seberapa banyak mockup yang anda mahu dan muat turun secara percuma. Muat turun percuma ada tanda kecil “Made with Rupa” di sudut gambar.',
    },
    {
      q: 'Adakah logo saya dimuat naik ke mana-mana?',
      a: 'Tidak. Logo, foto dan model 3D anda kekal dalam pelayar, dalam peranti anda. Rupa tiada pelayan yang menerimanya.',
    },
    {
      q: 'Fail apa yang boleh saya guna?',
      a: 'Logo dan foto: PNG, JPG atau WebP. PNG berlatar telus paling cantik pada produk. Anda juga boleh guna model 3D sendiri dalam fail .glb.',
    },
    {
      q: 'Apakah saiz gambarnya?',
      a: 'Segi empat sama (1:1) untuk Shopee, 4:5 untuk Instagram, atau 9:16 untuk TikTok, 2048 piksel pada sisi terpanjang. Cukup tajam untuk mana-mana senarai produk.',
    },
    {
      q: 'Adakah kerja saya disimpan?',
      a: 'Tidak. Setiap lawatan bermula dengan reka bentuk baharu, dan memuat semula halaman akan memadamnya. Muat turun gambar anda sebelum keluar.',
    },
  ],
  footerMeaning: '“Rupa” bermaksud penampilan.',
  openTheEditor: 'Buka editor',

  products: { tumbler: 'Tumbler', phoneCase: 'Sarung telefon' },
  variants: {
    'mini-200': 'Mini 200ml',
    'kids-410': 'Kanak-kanak 410ml',
    'slim-530': 'Langsing 530ml',
    'large-950': 'Besar 950ml',
    standard: 'Biasa',
  },
  yourModel3d: 'Model 3D anda',
  sizeOf: (product: string) => `Saiz ${product.toLowerCase()}`,
  modelNotGlb: 'Gunakan fail .glb. Kebanyakan aplikasi 3D, seperti Blender, boleh eksport fail ini.',
  modelTooBig: (mb: number) => `Fail itu melebihi ${mb} MB. Cuba eksport dalam saiz lebih kecil.`,

  tabs: { product: 'Produk', design: 'Logo & teks', style: 'Gaya' },
  editorSettings: 'Tetapan editor',
  sections: {
    product: 'Produk',
    yourModel: 'Model anda',
    colour: 'Warna',
    logo: 'Logo',
    logoPosition: 'Kedudukan logo',
    text: 'Teks',
    lighting: 'Pencahayaan',
    background: 'Latar belakang',
  },

  uploadLogo: 'Muat naik logo',
  logoFormats: 'PNG, JPG atau WebP. Kekal dalam peranti anda.',
  logoWrongType: 'Gunakan imej PNG, JPG atau WebP.',
  yourLogo: 'Logo anda',

  slider: {
    around: 'Keliling',
    upDown: 'Atas dan bawah',
    size: 'Saiz',
    rotate: 'Putar',
    leftRight: 'Kiri dan kanan',
    zoom: 'Zum',
  },

  textPlaceholder: 'Nama kedai atau slogan',
  textAria: 'Teks pada produk',
  textStyle: 'Gaya teks',
  fonts: { bold: 'Tebal', serif: 'Serif', typewriter: 'Mesin taip' },

  printArea: 'Kawasan cetakan',
  noPrint: 'Tiada cetakan',
  printAreaHint:
    'Bahagian tempat logo anda diletak. Namakannya “Label” atau “Print” dalam aplikasi 3D anda dan ia akan dipilih secara automatik.',
  printStyle: 'Gaya cetakan',
  printTypes: {
    place: { label: 'Letak', hint: 'Logo yang boleh dialih dan diubah saiz, seperti pada baju' },
    wrap: { label: 'Keliling', hint: 'Bergerak mengelilingi produk bulat, seperti tumbler' },
    full: { label: 'Penuh', hint: 'Memenuhi seluruh kawasan cetakan, seperti belakang sarung' },
  },
  printSide: 'Sisi cetakan',
  sides: { 0: 'Depan', 90: 'Kanan', 180: 'Belakang', 270: 'Kiri' },
  colourParts: 'Bahagian yang ikut warna',
  openingModel: 'Membuka model anda…',
  modelFailed: 'Fail ini tidak dapat dibuka sebagai model 3D. Cuba eksport semula sebagai .glb.',

  lighting: { studio: 'Studio', indoor: 'Dalam rumah', outdoor: 'Luar' },
  backgroundTypes: { solid: 'Warna', gradient: 'Gradien', photo: 'Foto', transparent: 'Tiada' },
  changePhoto: 'Tukar foto',
  yourBackgroundPhoto: 'Foto latar belakang anda',
  photoHint: 'Foto kedai, meja atau rak anda sesuai. Ia kekal dalam peranti anda.',
  transparentHint: 'PNG tanpa latar belakang, jadi anda boleh letak produk pada mana-mana foto atau reka bentuk.',

  views: { front: 'Depan', threeQuarter: '¾', side: 'Sisi', back: 'Belakang', top: 'Atas' },
  viewNames: { front: 'Depan', threeQuarter: 'Serong', side: 'Sisi', back: 'Belakang', top: 'Atas' },
  viewAria: (name: string) => `Pandangan ${name.toLowerCase()}`,
  turnLeft: 'Pusing ke kiri',
  turnRight: 'Pusing ke kanan',

  photoSize: 'Saiz gambar',
  downloadPng: 'Muat turun PNG',
  fourAngles: '4 sudut',
  saving: 'Menyimpan…',
  savesAngles: (names: string) => `Simpan ${names}`,
  sizeCaption: (w: number, h: number) => `${w} × ${h} px, dengan tanda kecil Rupa.`,
  saveFailed: 'Gambar tidak dapat disimpan. Cuba lagi.',
}

export const dictionaries: Record<Lang, Dictionary> = { en, ms }

// The interface text in the user's chosen language
export function useT(): Dictionary {
  return dictionaries[useEditorStore((s) => s.lang)]
}
