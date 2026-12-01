import { useEditorStore, type Lang } from './store'

export type { Lang }

// Every piece of interface text, in English and Bahasa Melayu.
// The Malay is everyday Malaysian Malay, the way sellers talk (gambar,
// casing, listing, tak), not formal textbook Malay. Product, size and lighting names are keyed by their ids in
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

  heroTitle: 'Tengok rupa produk anda sebelum cetak',
  heroBody:
    'Letak logo anda pada tumbler atau casing telefon, dan dapatkan gambar produk yang cantik untuk listing Shopee atau TikTok Shop. Tak perlu daftar, dan semua gambar kekal dalam telefon atau komputer anda.',
  makeMockup: 'Buat mockup',
  tryYourLogo: 'Cuba dengan logo anda',
  changeLogo: 'Tukar logo',
  removeLogo: 'Buang logo',
  pullToRefresh: 'Tarik ke bawah untuk muat semula',
  releaseToRefresh: 'Lepaskan untuk muat semula',
  refreshing: 'Sedang muat semula…',
  startOver: 'Mula semula',
  startOverConfirm: 'Padam semua logo, teks, model dan tetapan?',
  cancel: 'Batal',
  clear: 'Padam',
  madeWithRupa: 'Dibuat dengan Rupa',
  madeWithRupaBody:
    'Pilih produk, masukkan logo, pilih warna dan latar, terus muat turun. Semua gambar di bawah memang dimuat turun terus dari editor, guna logo contoh.',
  showcase: {
    largeOffwhite: 'Putih gading, latar kelabu studio',
    slimSage: 'Hijau sage, latar gradien hijau pudina',
    phoneCase: 'Cetak penuh di belakang, dilihat dari sisi',
    kidsPhoto: 'Merah jambu pudar, atas gambar sendiri',
    largeNavy: 'Biru gelap, dengan logo dan nama kedai',
    miniSand: 'Warna pasir, latar kelabu arang',
  },
  mockupAlt: 'mockup',
  questions: 'Soalan lazim',
  faqs: [
    {
      q: 'Rupa percuma ke?',
      a: 'Ya. Buatlah seberapa banyak mockup yang anda nak, dan muat turun secara percuma. Gambar versi percuma ada tanda kecil “Made with Rupa” di penjuru.',
    },
    {
      q: 'Logo saya dihantar ke mana-mana tak?',
      a: 'Tidak. Logo, gambar dan model 3D anda kekal dalam browser, dalam peranti anda sendiri. Rupa tak ada server yang terima fail anda.',
    },
    {
      q: 'Boleh guna fail apa?',
      a: 'Untuk logo dan gambar: PNG, JPG atau WebP. PNG tanpa latar (transparent) paling cantik bila diletak pada produk. Model 3D sendiri pun boleh, dalam format .glb.',
    },
    {
      q: 'Gambar yang dimuat turun saiz berapa?',
      a: 'Segi empat sama (1:1) untuk Shopee, 4:5 untuk Instagram, atau 9:16 untuk TikTok. Sisi paling panjang 2048 piksel, cukup tajam untuk mana-mana listing.',
    },
    {
      q: 'Kerja saya akan disimpan tak?',
      a: 'Tidak. Setiap kali dibuka, anda mula dengan reka bentuk baru, dan kalau muat semula halaman, semuanya akan hilang. Jadi muat turun gambar dulu sebelum keluar.',
    },
  ],
  footerMeaning: '“Rupa”, sebab rupa produk itu yang orang nampak dulu.',
  openTheEditor: 'Buka editor',

  products: { tumbler: 'Tumbler', phoneCase: 'Casing telefon' },
  variants: {
    'mini-200': 'Mini 200ml',
    'kids-410': 'Kids 410ml',
    'slim-530': 'Slim 530ml',
    'large-950': 'Besar 950ml',
    standard: 'Standard',
  },
  yourModel3d: 'Model 3D anda',
  sizeOf: (product: string) => `Saiz ${product.toLowerCase()}`,
  modelNotGlb: 'Guna fail .glb. Kebanyakan aplikasi 3D, macam Blender, boleh export fail ni.',
  modelTooBig: (mb: number) => `Fail tu lebih ${mb} MB. Cuba export dengan saiz lebih kecil.`,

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
  logoFormats: 'PNG, JPG atau WebP. Fail kekal dalam peranti anda.',
  logoWrongType: 'Guna gambar PNG, JPG atau WebP.',
  yourLogo: 'Logo anda',

  slider: {
    around: 'Keliling',
    upDown: 'Atas bawah',
    size: 'Saiz',
    rotate: 'Pusing',
    leftRight: 'Kiri kanan',
    zoom: 'Zoom',
  },

  textPlaceholder: 'Nama kedai atau slogan',
  textAria: 'Teks pada produk',
  textStyle: 'Gaya tulisan',
  fonts: { bold: 'Tebal', serif: 'Serif', typewriter: 'Mesin taip' },

  printArea: 'Bahagian cetakan',
  noPrint: 'Tak dicetak',
  printAreaHint:
    'Bahagian untuk letak logo. Kalau anda namakan bahagian tu “Label” atau “Print” dalam aplikasi 3D, Rupa akan pilih sendiri.',
  printStyle: 'Cara cetak',
  printTypes: {
    place: { label: 'Letak', hint: 'Logo boleh dialih dan dibesar kecilkan, macam pada baju' },
    wrap: { label: 'Keliling', hint: 'Logo bergerak keliling produk bulat, macam tumbler' },
    full: { label: 'Penuh', hint: 'Cetak penuh satu bahagian, macam belakang casing' },
  },
  printSide: 'Sisi cetakan',
  sides: { 0: 'Depan', 90: 'Kanan', 180: 'Belakang', 270: 'Kiri' },
  colourParts: 'Bahagian yang ikut warna',
  openingModel: 'Sedang buka model anda…',
  modelFailed: 'Fail ni tak boleh dibuka sebagai model 3D. Cuba export semula sebagai .glb.',

  lighting: { studio: 'Studio', indoor: 'Dalam rumah', outdoor: 'Luar rumah' },
  backgroundTypes: { solid: 'Satu warna', gradient: 'Gradien', photo: 'Gambar', transparent: 'Tiada' },
  changePhoto: 'Tukar gambar',
  yourBackgroundPhoto: 'Gambar latar anda',
  photoHint: 'Gambar kedai, meja atau rak memang sesuai. Gambar ni kekal dalam peranti anda.',
  transparentHint: 'PNG tanpa latar, jadi anda boleh letak produk atas mana-mana gambar atau design.',

  views: { front: 'Depan', threeQuarter: '¾', side: 'Sisi', back: 'Belakang', top: 'Atas' },
  viewNames: { front: 'Depan', threeQuarter: 'Serong', side: 'Sisi', back: 'Belakang', top: 'Atas' },
  viewAria: (name: string) => `Pandangan ${name.toLowerCase()}`,
  turnLeft: 'Pusing ke kiri',
  turnRight: 'Pusing ke kanan',

  photoSize: 'Saiz gambar',
  downloadPng: 'Muat turun PNG',
  fourAngles: '4 sudut',
  saving: 'Sedang simpan…',
  savesAngles: (names: string) => `Simpan 4 gambar: ${names.toLowerCase()}`,
  sizeCaption: (w: number, h: number) => `${w} × ${h} px, dengan tanda kecil Rupa.`,
  saveFailed: 'Gambar tak dapat disimpan. Cuba lagi.',
}

export const dictionaries: Record<Lang, Dictionary> = { en, ms }

// The interface text in the user's chosen language
export function useT(): Dictionary {
  return dictionaries[useEditorStore((s) => s.lang)]
}
