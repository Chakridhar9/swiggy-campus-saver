import type { CouponCategory, CouponSortOption, DemoCoupon } from '../types/coupon'

export const ALL_CAMPUS_RESTAURANTS_LABEL = 'All Campus Kitchens (Demo)'

export const DEMO_COUPON_RESTAURANTS: string[] = [
  ALL_CAMPUS_RESTAURANTS_LABEL,
  'Campus Bowl Kitchen (Sample)',
  'Hostel Hub Grill (Sample)',
  'Nizam Spice Pot (Sample)',
  'Dakshin Tiffin House (Sample)',
]

export const COUPON_CATEGORIES: CouponCategory[] = [
  'All Offers',
  'Percentage Discounts',
  'Flat Discounts',
  'Free Delivery',
  'Restaurant-Specific Offers',
]

export const COUPON_SORT_OPTIONS: { value: CouponSortOption; label: string }[] =
  [
    { value: 'highest-savings', label: 'Highest Savings' },
    { value: 'lowest-min-order', label: 'Lowest Min. Order' },
    { value: 'expiring-soon', label: 'Expiring Soon' },
  ]

export const DEMO_COUPONS: DemoCoupon[] = [
  {
    id: 'campus-pct-25',
    name: '25% Student Saver',
    code: 'CAMPUS25',
    category: 'Percentage Discounts',
    discountType: 'percentage',
    discountValue: 25,
    maxDiscount: 60,
    minOrderValue: 140,
    expiryDate: '2027-03-31',
    applicableRestaurant: ALL_CAMPUS_RESTAURANTS_LABEL,
    description:
      'Get 25% off on eligible campus meal orders above ₹140, capped at ₹60.',
    restrictions: [
      'Demonstration offer only; not a live Swiggy coupon.',
      'Maximum discount capped at ₹60 per order.',
    ],
  },
  {
    id: 'flat-30',
    name: 'Flat ₹30 Campus Bite',
    code: 'CAMPUS30',
    category: 'Flat Discounts',
    discountType: 'flat',
    discountValue: 30,
    maxDiscount: 30,
    minOrderValue: 129,
    expiryDate: '2027-02-28',
    applicableRestaurant: ALL_CAMPUS_RESTAURANTS_LABEL,
    description:
      'Flat ₹30 off on lunch and dinner orders of ₹129 or more.',
    restrictions: [
      'Demonstration offer only.',
      'Valid once per demonstration session.',
    ],
  },
  {
    id: 'flat-45',
    name: 'Combo Saver ₹45 OFF',
    code: 'SAVER45',
    category: 'Flat Discounts',
    discountType: 'flat',
    discountValue: 45,
    maxDiscount: 45,
    minOrderValue: 199,
    expiryDate: '2027-01-31',
    applicableRestaurant: ALL_CAMPUS_RESTAURANTS_LABEL,
    description:
      'Save ₹45 instantly on combo meals and group orders above ₹199.',
    restrictions: [
      'Minimum cart value of ₹199 required.',
      'Cannot be combined with other demonstration coupons.',
    ],
  },
  {
    id: 'flat-75-mega',
    name: 'Mega Hostel Feast ₹75 OFF',
    code: 'HOSTEL75',
    category: 'Flat Discounts',
    discountType: 'flat',
    discountValue: 75,
    maxDiscount: 75,
    minOrderValue: 349,
    expiryDate: '2027-02-15',
    applicableRestaurant: ALL_CAMPUS_RESTAURANTS_LABEL,
    description:
      'Large flat ₹75 discount on group orders above ₹349.',
    restrictions: [
      'Requires ₹349 minimum order value.',
      'Demonstration offer only.',
    ],
  },
  {
    id: 'free-delivery-pass',
    name: 'Campus Free Delivery',
    code: 'FREEDEL',
    category: 'Free Delivery',
    discountType: 'free-delivery',
    discountValue: 0,
    maxDiscount: 25,
    minOrderValue: 99,
    expiryDate: '2027-03-15',
    applicableRestaurant: ALL_CAMPUS_RESTAURANTS_LABEL,
    description:
      'Waives the estimated ₹25 demonstration delivery charge on orders ₹99+.',
    restrictions: [
      'Applies to estimated demonstration delivery charge only.',
      'Minimum order ₹99.',
    ],
  },
  {
    id: 'bowl-kitchen-50',
    name: 'Campus Bowl Special ₹50 OFF',
    code: 'BOWL50',
    category: 'Restaurant-Specific Offers',
    discountType: 'flat',
    discountValue: 50,
    maxDiscount: 50,
    minOrderValue: 145,
    expiryDate: '2027-02-20',
    applicableRestaurant: 'Campus Bowl Kitchen (Sample)',
    description:
      'Exclusive ₹50 off on rice bowls at Campus Bowl Kitchen (Sample).',
    restrictions: [
      'Valid only at Campus Bowl Kitchen (Sample).',
      'Minimum order ₹145.',
    ],
  },
  {
    id: 'nizam-biryani-40',
    name: 'Nizam Biryani ₹40 OFF',
    code: 'NIZAM40',
    category: 'Restaurant-Specific Offers',
    discountType: 'flat',
    discountValue: 40,
    maxDiscount: 40,
    minOrderValue: 179,
    expiryDate: '2027-02-10',
    applicableRestaurant: 'Nizam Spice Pot (Sample)',
    description:
      'Save ₹40 on Dum Biryani orders from Nizam Spice Pot (Sample).',
    restrictions: [
      'Valid only at Nizam Spice Pot (Sample).',
      'Minimum order ₹179.',
    ],
  },
  {
    id: 'expired-welcome-50',
    name: 'Semester Kickoff ₹50 OFF',
    code: 'SEMSTART50',
    category: 'Percentage Discounts',
    discountType: 'percentage',
    discountValue: 30,
    maxDiscount: 50,
    minOrderValue: 120,
    expiryDate: '2026-06-30',
    applicableRestaurant: ALL_CAMPUS_RESTAURANTS_LABEL,
    description:
      'Expired demonstration offer included to verify expiry validation.',
    restrictions: [
      'Expired demonstration coupon.',
      'Cannot be applied to orders.',
    ],
  },
]
