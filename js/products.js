export const PRODUCTS = [
  { id:'glow-serum', name:'LUMIÈRE GLOW SERUM', sub:'Vitamin C Radiance Serum', price:48, img:'assets/images/p1.jpg', tag:'Signature',
    desc:'A weightless golden serum with vitamin C, made to leave skin looking fresh and luminous.',
    details:{ Size:'30 ml / 1.0 fl oz', Texture:'Light, silky, fast-absorbing', 'Key ingredients':'Vitamin C, hyaluronic acid, botanical extracts', Ritual:'Morning, after cleansing. Two drops across the face.', Packaging:'Amber-tinted glass, brushed champagne metal cap' } },
  { id:'pure-hydration', name:'PURE HYDRATION', sub:'Hyaluronic Moisture Cream', price:42, img:'assets/images/p2.jpg', tag:'Daily',
    desc:'A cushioned, cloud-soft cream with hyaluronic acid for skin that feels comfortable all day.',
    details:{ Size:'50 ml / 1.7 fl oz', Texture:'Soft, whipped, non-greasy', 'Key ingredients':'Hyaluronic acid, sage leaf extract, squalane', Ritual:'Morning and evening, after serum.', Packaging:'Porcelain-white jar with a matte sage lid' } },
  { id:'botanical-reset', name:'BOTANICAL RESET', sub:'Gentle Facial Cleanser', price:32, img:'assets/images/p3.jpg', tag:'Cleanse',
    desc:'A gentle, creamy cleanser with botanical extracts that lifts the day away and leaves skin soft.',
    details:{ Size:'150 ml / 5.0 fl oz', Texture:'Creamy gel that melts into a light foam', 'Key ingredients':'Olive leaf extract, eucalyptus, glycerin', Ritual:'Morning and evening, on damp skin.', Packaging:'Soft-touch sage pump bottle' } },
  { id:'night-ritual', name:'NIGHT RITUAL', sub:'Overnight Renewal Cream', price:56, img:'assets/images/p4.jpg', tag:'Evening',
    desc:'A rich overnight cream with peptides, designed to leave skin feeling renewed by morning.',
    details:{ Size:'50 ml / 1.7 fl oz', Texture:'Rich, velvety, comforting', 'Key ingredients':'Peptides, shea butter, botanical extracts', Ritual:'Evening, as the final step.', Packaging:'Deep cocoa glass jar with a champagne lid' } }
];
export const INGREDIENTS = [
  { label:'Brightening Complexion Care', title:'Vitamin C', text:'A classic skincare ingredient, picked for citrus-fresh formulas that leave skin looking bright and even. Used in our Glow Serum.', tags:'Glow Serum · Citrus · Fresh' },
  { label:'Weightless Moisture', title:'Hyaluronic Acid', text:'A water-loving ingredient that gives creams a plump, cushioned feel and helps skin feel soft and comfortable. Used in Pure Hydration.', tags:'Pure Hydration · Water · Soft' },
  { label:'From The Garden', title:'Botanical Extracts', text:'Olive leaf, sage and eucalyptus, gathered for their gentle character and natural scent. Used across the collection.', tags:'Botanical Reset · Leaf · Calm' },
  { label:'Texture & Finish', title:'Peptides', text:'Small chains of amino acids used in our evening cream for a rich, silky finish that feels restorative overnight. Used in Night Ritual.', tags:'Night Ritual · Silk · Evening' }
];
export const LAB_VIEWS = {
  front:{ title:'Front', text:'The full bottle: slim amber glass, a champagne collar and a pearl-white dropper bulb, with a quiet engraved label.' },
  cap:{ title:'Cap', text:'A brushed champagne metal collar with a soft rubber dropper bulb. The cap is weighted so it closes with a satisfying click.' },
  glass:{ title:'Glass', text:'Thick, polished glass with a heavy base. Refined to catch the light and made to be kept on your shelf and refilled.' },
  liquid:{ title:'Formula', text:'A transparent golden serum seen through the glass: light in texture and citrus-fresh in character.' },
  base:{ title:'Base', text:'A weighty glass base that anchors the bottle and sends a soft ring of light across the surface.' }
};
