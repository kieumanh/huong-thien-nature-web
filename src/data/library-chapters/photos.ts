function photo(source: string, vi: string, en: string, width = 1200, height = 800) {
  return { source, width, height, alt: { vi, en } };
}

// Local WebP crops, with the original Pixabay source for each photograph.
export const chapterPhotos = {
  '7553795': photo('https://pixabay.com/photos/walking-path-path-forest-park-7553795/', 'Một người đi xa trên lối công viên dưới tán cây xanh và vàng.', 'A walker in the distance on a park path under green and golden trees.'),
  '2306471': photo('https://pixabay.com/photos/coffee-pen-notebook-open-notebook-2306471/', 'Tách cà phê xanh, quyển sổ mở và bút trên bàn gỗ.', 'A blue cup of coffee, an open notebook and a pen on a wooden table.'),
  '1107476': photo('https://pixabay.com/photos/calm-down-bank-meditation-seat-1107476/', 'Ghế gỗ trống bên lối đi phủ lá, có nắng chiếu qua tán cây.', 'An empty wooden bench by a leaf-covered path with sunlight filtering through trees.'),
  '7934557': photo('https://pixabay.com/photos/window-rain-drops-glass-surface-7934557/', 'Giọt mưa trên cửa kính, phía sau là vòm cây xanh mờ.', 'Raindrops on a window with blurred green foliage beyond.'),
  '6579658': photo('https://pixabay.com/photos/tea-cup-window-relax-raindrops-6579658/', 'Tách sáng màu đặt bên cửa sổ gỗ có nắng hắt qua rèm.', 'A pale cup on a wooden windowsill with sunlight coming through a curtain.'),
  '389401': photo('https://pixabay.com/photos/pen-journal-writing-paper-diary-389401/', 'Chiếc bút đặt ngang quyển sổ mở dưới một vệt nắng.', 'A pen lying across an open notebook in a patch of sunlight.'),
  '2708034': photo('https://pixabay.com/photos/women-tea-cafe-drink-tea-japan-2708034/', 'Một người đang chuẩn bị đồ uống cạnh nhiều chiếc tách sứ nhỏ.', 'A person preparing a drink beside several small ceramic cups.'),
  '3449802': photo('https://pixabay.com/photos/coffee-cafe-tea-espresso-latte-3449802/', 'Hai tách đồ uống với hai chiếc thìa đặt cạnh nhau trên bàn gỗ.', 'Two cups of different drinks and their spoons side by side on a wooden table.'),
  '1283215': photo('https://pixabay.com/photos/man-hands-tea-cups-pouring-1283215/', 'Đôi tay cầm ấm trà trước hàng chén nhỏ trên bàn gỗ.', 'Hands holding a teapot in front of a row of small cups on a wooden table.', 880, 589),
  '9132664': photo('https://pixabay.com/photos/vegetables-cooking-kitchen-9132664/', 'Đôi tay chuẩn bị rau và cà chua trên thớt gỗ trong bếp.', 'Hands preparing greens and tomatoes on a wooden chopping board in a kitchen.'),
  '924954': photo('https://pixabay.com/photos/smartphone-mobile-technology-book-924954/', 'Điện thoại màn hình tối, quyển sổ mở và một cốc đặt trên bàn.', 'A phone with a dark screen, an open notebook and a cup on a table.'),
  '7591049': photo('https://pixabay.com/photos/park-bank-fog-sun-haze-7591049/', 'Ghế công viên giữa cỏ, với một vệt sáng xuyên qua màn sương.', 'A park bench in the grass with a shaft of light cutting through the mist.'),
  '2774706': photo('https://pixabay.com/photos/seedlings-lettuce-vegetables-2774706/', 'Nhìn từ trên xuống, nhiều cây rau non xanh phủ kín một ô đất.', 'Many young green seedlings covering a garden bed, seen from above.'),
  '5992240': photo('https://pixabay.com/photos/basket-vegetables-harvest-garden-5992240/', 'Giỏ mây đựng bí vàng, cà chua, đậu và rau thơm.', 'A wicker basket holding yellow squash, tomatoes, beans and herbs.'),
  '8080788': photo('https://pixabay.com/photos/soil-plants-grow-agriculture-green-8080788/', 'Bàn tay rưới những giọt nước xuống cạnh một cây non trên đất.', 'A hand letting droplets fall beside a young seedling in the soil.'),
} as const;
