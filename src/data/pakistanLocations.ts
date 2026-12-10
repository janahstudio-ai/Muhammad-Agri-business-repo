export interface ProvinceCities {
  id: string;
  nameEn: string;
  nameUr: string;
  cities: { en: string; ur: string }[];
}

export const PAKISTAN_PROVINCES: ProvinceCities[] = [
  {
    id: 'Punjab',
    nameEn: 'Punjab',
    nameUr: 'پنجاب',
    cities: [
      { en: 'Lahore', ur: 'لاہور' },
      { en: 'Rawalpindi', ur: 'راولپنڈی' },
      { en: 'Faisalabad', ur: 'فیصل آباد' },
      { en: 'Multan', ur: 'ملتان' },
      { en: 'Gujranwala', ur: 'گوجرانوالہ' },
      { en: 'Sialkot', ur: 'سیالکوٹ' },
      { en: 'Bahawalpur', ur: 'بہاولپور' },
      { en: 'Sargodha', ur: 'سرگودھا' },
      { en: 'Gujrat', ur: 'گجرات' },
      { en: 'Sahiwal', ur: 'ساہیوال' },
    ],
  },
  {
    id: 'Sindh',
    nameEn: 'Sindh',
    nameUr: 'سندھ',
    cities: [
      { en: 'Karachi', ur: 'کراچی' },
      { en: 'Hyderabad', ur: 'حیدرآباد' },
      { en: 'Sukkur', ur: 'سکھر' },
      { en: 'Larkana', ur: 'لاڑکانہ' },
      { en: 'Nawabshah', ur: 'نواب شاہ' },
      { en: 'Mirpur Khas', ur: 'میرپور خاص' },
    ],
  },
  {
    id: 'Khyber Pakhtunkhwa',
    nameEn: 'Khyber Pakhtunkhwa',
    nameUr: 'خیبر پختونخوا',
    cities: [
      { en: 'Peshawar', ur: 'پشاور' },
      { en: 'Abbottabad', ur: 'ایبٹ آباد' },
      { en: 'Mardan', ur: 'مردان' },
      { en: 'Swat (Mingora)', ur: 'سوات (مینگورہ)' },
      { en: 'Mansehra', ur: 'مانسہرہ' },
      { en: 'Kohat', ur: 'کوہاٹ' },
      { en: 'Dera Ismail Khan', ur: 'ڈیرہ اسماعیل خان' },
      { en: 'Bannu', ur: 'بنوں' },
    ],
  },
  {
    id: 'Islamabad Capital Territory',
    nameEn: 'Islamabad (ICT)',
    nameUr: 'وفاقی دارالحکومت اسلام آباد',
    cities: [{ en: 'Islamabad', ur: 'اسلام آباد' }],
  },
  {
    id: 'Balochistan',
    nameEn: 'Balochistan',
    nameUr: 'بلوچستان',
    cities: [
      { en: 'Quetta', ur: 'کوئٹہ' },
      { en: 'Gwadar', ur: 'گوادر' },
      { en: 'Turbat', ur: 'تربت' },
      { en: 'Khuzdar', ur: 'خضدار' },
      { en: 'Sibi', ur: 'سبی' },
    ],
  },
  {
    id: 'Azad Jammu & Kashmir',
    nameEn: 'Azad Jammu & Kashmir',
    nameUr: 'آزاد جموں و کشمیر',
    cities: [
      { en: 'Muzaffarabad', ur: 'مظفرآباد' },
      { en: 'Mirpur', ur: 'میرپور' },
      { en: 'Rawalakot', ur: 'راولاکوٹ' },
      { en: 'Bagh', ur: 'باغ' },
    ],
  },
  {
    id: 'Gilgit-Baltistan',
    nameEn: 'Gilgit-Baltistan',
    nameUr: 'گلگت بلتستان',
    cities: [
      { en: 'Gilgit', ur: 'گلگت' },
      { en: 'Skardu', ur: 'سکردو' },
      { en: 'Hunza', ur: 'ہنزہ' },
      { en: 'Chilas', ur: 'چلاس' },
    ],
  },
];
