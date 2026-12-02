import { libraryChapter } from './chapter.ts';

const gardenSource = {
  title: 'Illinois Extension · Home Vegetable Gardening, Get Started',
  url: 'https://extension.illinois.edu/gardening/get-started',
};

export const gardenChapters = [
  libraryChapter({
    slug: 'observing-sun-wind-and-water',
    viSlug: 'quan-sat-nang-gio-va-nuoc-trong-vuon',
    photo: '2774706',
    topic: 'thien-nhien',
    figures: [{ ref: 'ill:observing-a-garden', after: 3 }, { ref: 'pixabay:8080788', after: 5 }],
    related: ['mindful-gardening', 'listening-to-nature', 'keeping-a-garden-season-journal'],
    sources: [gardenSource, {
      title: 'University of Minnesota Extension · Tips for Climate-Ready Gardening',
      url: 'https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/tips-for-climate-ready-gardening',
    }],
    vi: {
      category: 'Thiên nhiên',
      title: 'Quan sát nắng, gió và nước trong vườn',
      description: 'Vẽ sơ đồ một góc vườn, nhìn lại vào những thời điểm khác nhau và tìm đường đi của nắng, gió, nước trước khi thay đổi cách chăm.',
      introduction: 'Một góc luống có thể sáng khi mình ghé buổi trưa mà nằm trong bóng tường suốt buổi sáng. Hai chậu cách nhau một sải tay có thể chịu gió khác nhau. Sau mưa, nước có khi tới từ mái nhà chứ không rơi đều lên vườn. Muốn hiểu một nơi, mình có thể trở lại đúng chỗ đó vào vài thời điểm, ghi điều thấy được và để riêng câu hỏi còn mở. Mình chỉ cần một tờ giấy cho một ô đất, vài chậu cây hoặc một ban công.',
      sections: [
        { title: 'Vẽ một góc có thể đứng nhìn lại', paragraphs: [
          'Chọn một khu vừa đủ nhìn từ một vị trí an toàn. Phác hàng rào, bờ luống, chậu hoặc mái che đang có. Đánh dấu nơi mình đứng, lấy một cột nhà, góc tường hay cây lớn làm mốc. Sơ đồ có thể đơn giản như hình chữ nhật với mấy ký hiệu. Mình sẽ dùng nó để lần sau đặt điều quan sát vào cùng vị trí.',
          'Ghi ngày, giờ và thời tiết gần đúng. Nếu góc vườn thuộc không gian làm chung, hỏi trước khi đặt vật đánh dấu, dịch chậu hoặc bước vào luống. Đứng từ lối đi thường đã đủ thấy nhiều điều. Với ban công, tránh nghiêng người qua lan can và chọn vị trí có thể quan sát trong nhà vào hôm gió lớn.',
        ] },
        { title: 'Đi theo bóng qua vài giờ', paragraphs: [
          'Tìm ranh giới của bóng ở một lần buổi sáng, một lần gần trưa và một lần buổi chiều khi có thể. Có thể ký hiệu vùng có nắng trực tiếp và vùng sáng tán xạ bằng hai màu. Ghi theo những lúc đã nhìn. Nếu thấy nắng lúc chín giờ và bóng lúc mười một giờ, mình mới biết có thay đổi giữa hai lần đó. Lần sau có thể ghé vào giữa hai mốc để biết thêm.',
          'Vào ngày nhiều mây hoặc sau khi cây lớn lên, ánh sáng tại cùng vị trí có thể khác. Quan sát thêm một ngày để thấy điều lặp lại và điều chưa rõ. Nếu định trồng mới, xem nhu cầu ánh sáng của loại cây mình định trồng từ nguồn phù hợp với nơi sống. Tờ sơ đồ giúp đối chiếu nhu cầu ấy với góc cụ thể đang có.',
        ] },
        { title: 'Đọc gió từ dấu hiệu nhẹ', paragraphs: [
          'Nhìn lá rung ở độ cao khác nhau hoặc một dải vải nhẹ đã cố định chắc ở chỗ an toàn, nếu có. Ghi khoảng nào gió rõ và gió đi từ lối nào vào. Hướng có thể đổi theo thời điểm, thời tiết và vật cản. Đứng nối hai góc vườn để so sánh, vẫn giữ cùng loại dấu hiệu nếu có thể. Sau lần ghi, cất vật đánh dấu để chúng không bị thổi đi.',
          'Chậu ở sát cửa có thể được tường che, còn chậu ở ngay khe giữa hai bức tường có thể thấy gió thường xuyên hơn. Hãy viết điều đã thấy bằng lời ngắn, như “lá phía lối vào rung nhiều hơn lúc khoảng bốn giờ”. Minh họa dưới đây là một sơ đồ ví dụ, với mũi tên chỉ thứ cần tìm ở chính khu vườn của mình.',
        ] },
        { title: 'Nhìn nước từ chỗ đến tới chỗ đọng', paragraphs: [
          'Sau một trận mưa vừa phải và khi khu vực đã an toàn, xem nước tới từ đâu, chảy theo lối nào và còn đọng ở đâu. Vết bùn, đường lá bị dồn lại hoặc một vũng nước cho thêm gợi ý. Sau một lúc, nhìn lại đúng chỗ ấy. Ghi nước còn thấy hay đã rút, và vùng đất nào nhìn ẩm hơn xung quanh.',
          'Nếu có chậu, để ý vị trí chậu và khay ở dưới. Khoảng đất sẫm màu và nước đọng lâu đáng được theo dõi thêm trong điều kiện tương tự. Một trận mưa không kể hết lịch của góc vườn. Khi trời giông, đường trơn hoặc nước dâng, đợi tới lúc có thể quan sát an toàn. Việc xem đường đi của nước có thể bắt đầu bằng một vết còn lại sau mưa.',
        ] },
        { title: 'Đặt ba lớp quan sát lên một sơ đồ', paragraphs: [
          'Có thể dùng nét tô cho bóng, mũi tên cho gió và chấm cho chỗ đọng nước. Viết giờ cạnh từng ký hiệu. Nếu một góc có bóng lâu và hay ẩm sau mưa, ghi hai điều ấy rồi thêm câu hỏi. “Chỗ này sau hai giờ đã khô chưa?” hữu ích hơn kết luận vội rằng phải đổi toàn bộ luống. Lần sau mình biết cần quay lại để xem gì.',
          'Giữ riêng điều dự đoán, ví dụ “có thể nước chảy từ mép mái”. Chỉ nâng dự đoán thành nhận xét khi thấy đường nước lặp lại hoặc có cách kiểm tra. Nếu quan sát ở chỗ làm chung, hỏi người chăm luống đã thấy điều gì vào mùa khác. Kinh nghiệm của họ giúp mình thêm thời điểm để kiểm chứng trên cùng sơ đồ.',
        ] },
        { title: 'Chọn động tác nhỏ sau khi đã nhìn đủ', paragraphs: [
          'Khi sơ đồ đã cho thấy một khác biệt rõ, chọn một việc dễ đảo lại. Ví dụ, xem một chậu nhỏ ở hai vị trí mà không đổi loại cây và lịch chăm cùng lúc, nếu việc chuyển phù hợp với cây. Có khi việc phù hợp là giữ nguyên và nhìn lại sau một mưa nữa. Bản đồ cho biết bước quan sát tiếp theo cùng với chỗ có thể thử.',
          'Ghi lại cả điều không lặp lại. Một ngày gió lớn có thể là ngoại lệ đáng nhớ. Một tháng sau, tán cây hoặc hướng bóng khác đi, và mình có thể thêm lớp mới thay vì xóa lớp cũ. Những ghi chú theo ngày, giờ và vị trí sẽ có ích khi nhìn lại một mùa, hoặc khi muốn đặt một thử nghiệm nhỏ ở chương cuối cuốn này.',
        ] },
        { title: 'Một buổi quan sát quanh ba chậu', paragraphs: [
          'Hình dung ba chậu đặt dọc một bức tường. Buổi sáng, chậu đầu có nắng. Chiều đến, một dải bóng chạm cả ba. Sau mưa, chậu ở cuối gần chỗ nước từ mái rơi xuống. Mình ghi các mốc, đứng nhìn thêm sau một quãng rồi hỏi liệu chậu cuối còn ướt lâu hơn không. Chỉ một câu hỏi như vậy cũng đủ để trở lại ngày hôm sau với một việc quan sát rõ ràng.',
        ] },
      ],
      practice: { title: 'Ba mốc cho một góc vườn', steps: [
        'Phác sơ đồ từ một vị trí an toàn và chọn mốc cố định.',
        'Ghi nắng hoặc bóng ở ít nhất hai thời điểm. Ghi dấu hiệu của gió nếu có.',
        'Khi có dịp an toàn sau mưa, đánh dấu chỗ nước đi qua và nơi còn đọng.',
        'Viết một câu hỏi để quan sát lại. Chỉ chọn việc thay đổi nhỏ sau khi đã nhìn đủ.',
      ] },
      note: 'Hình minh họa chỉ gợi cách đánh dấu. Hãy ưu tiên an toàn và quan sát điều kiện của nơi mình chăm.',
    },
    en: {
      category: 'Nature',
      title: 'Observing Sun, Wind and Water in the Garden',
      description: 'Sketch one corner and observe patterns of light, wind and water before changing how you tend it.',
      introduction: 'A sunny spot at noon may have been shaded all morning. Two pots close together may get different wind or runoff. Return to the same corner at a few times and record what you see.',
      sections: [
        { title: 'Sketch a place you can revisit', paragraphs: [
          'Draw a wall, container or path as a reference. Note where you stood. Add the date, time and weather to each observation. Ask permission before moving anything in a shared space.',
        ] },
        { title: 'Follow the shade', paragraphs: [
          'Observe where direct sun reaches in the morning and afternoon. Two visits show what happened at those times. Another visit in between can fill in a gap. Look up the light needs of any plants you intend to grow.',
        ] },
        { title: 'Notice wind from movement', paragraphs: [
          'Leaves can show movement and its direction. Compare two spots at about the same time. Keep the observation specific, such as which leaves moved more at four o’clock. The diagram is a sample sketch, not a map of your site.',
        ] },
        { title: 'Look for water paths when conditions are safe', paragraphs: [
          'After rain, note traces of flow and places that still hold water. Come back at another time to see whether it has drained. Wait for safe conditions rather than entering a slippery or flooded spot.',
        ] },
        { title: 'Bring the observations together', paragraphs: [
          'Give each observation a location and time. Keep causes you are considering in the form of questions. If a patch stays shaded and damp, ask how long that lasts and when you can observe it again.',
        ] },
        { title: 'Choose a small next step', paragraphs: [
          'Another observation may be enough. If you try a change, choose one you can reverse. Keep older notes so you can compare what happens after plants grow or weather changes.',
        ] },
      ],
      practice: { title: 'Map one corner', steps: [
        'Choose a stable place to stand and draw a reference point.',
        'Record light and wind at a couple of times.',
        'When safe after rain, note flow and standing water.',
        'Keep one question for the next visit before making a change.',
      ] },
      note: 'Use the diagram as an example and observe your own site from a safe position.',
    },
  }),
  libraryChapter({
    slug: 'keeping-a-garden-season-journal',
    viSlug: 'ghi-lai-mot-mua-trong-khu-vuon',
    photo: '5992240',
    topic: 'thien-nhien',
    figures: [{ ref: 'album:veggie-bed-trellis', after: 2 }, { ref: 'pixabay:2774706', after: 4 }],
    related: ['observing-sun-wind-and-water', 'sun-moon-rhythms', 'one-small-garden-trial'],
    sources: [gardenSource, { title: 'University of California Agriculture and Natural Resources · A Garden Journal Can Be a Useful Tool', url: 'https://ucanr.edu/blog/stanislaus-sprout/article/garden-journal-can-be-useful-tool' }],
    vi: {
      category: 'Thiên nhiên',
      title: 'Ghi lại một mùa trong khu vườn',
      description: 'Theo dõi một góc vườn từ lúc bắt đầu tới khi thu hái hoặc kết thúc vụ, rồi dùng sổ để chọn điều giữ và điều cần thử lại.',
      introduction: 'Khi cầm giỏ rau cuối mùa, mình có thể nhớ lúc gieo nhưng đã quên một đoạn khá dài ở giữa. Mưa tới sớm hay muộn? Cây bắt đầu có lá mới khi nào? Đã đổi chỗ tưới vào tuần nào? Một quyển sổ mùa vườn giữ được những chi tiết giúp mình làm lại có căn cứ. Mùa trong chương này có thể là từ một lần gieo đến lần thu đầu, hoặc từ lúc nhận chăm một luống đến khi bàn giao. Điều quan trọng là chọn hai mốc mà mình nhận ra được.',
      sections: [
        { title: 'Bắt đầu bằng địa điểm, cây và mốc kết thúc', paragraphs: [
          'Chọn một luống, một nhóm chậu hoặc một đoạn hàng cây. Đặt tên dễ nhận, như “hai chậu rau cạnh cửa”. Ghi giống nếu biết, ngày gieo hay trồng, tình trạng lúc nhận chăm, và một hình phác vị trí. Có thể chụp một ảnh từ nơi sẽ đứng lại vài tuần sau. Nếu chưa biết giống, cứ ghi đặc điểm dễ thấy và để trống phần còn thiếu.',
          'Chọn trước một mốc kết thúc hợp với câu hỏi. Nếu muốn biết cây có cho lần thu đầu thuận lợi không, mùa ghi có thể dừng ở lần thu đó. Nếu muốn xem góc vườn đổi ra sao khi mưa nhiều hơn, chọn một khoảng quan sát rõ trên lịch. Không cần đợi tới cuối năm. Hai chậu rau cũng đủ để tập cách theo một chu kỳ.',
        ] },
        { title: 'Dùng một dòng cho mỗi lần có điều đáng ghi', paragraphs: [
          'Một dòng có thể gồm ngày, điều kiện, việc đã làm, điều thấy và câu hỏi. Ví dụ “ngày 8, mưa chiều, chưa tưới thêm, đất mặt còn ẩm ở chậu sát tường, mai xem lại”. Từ “mưa chiều” vừa đủ nếu đó là điều mình nhớ. Khi cùng làm với người khác, ghi đơn vị và tên luống rõ để họ biết đang nói chỗ nào.',
          'Không cần ghi từng lần ghé. Chọn một nhịp vừa sức, như xem mỗi tuần một lần, rồi thêm dòng khi có sự kiện như mưa lớn, đổi chỗ, cây bật lá hoặc bắt đầu thu. Có thể kết hợp ảnh và vài từ. Ảnh giúp nhìn lại màu sắc và dáng cây, còn một dòng chữ ghi được điều đã làm mà ảnh không thể cho biết.',
        ] },
        { title: 'Ghi cả những khoảng trống và lần thất bại', paragraphs: [
          'Một tuần đi vắng, có thể ghi “không có quan sát từ ngày 12 đến ngày 16”. Nếu ai đó tưới giúp và mình không biết lượng nước, ghi rõ. Khi cây héo hoặc mất vài cây con, viết thời điểm phát hiện, vị trí và điều còn thấy. Câu “không rõ vì đâu” giữ chỗ cho lần kiểm tra tiếp theo. Nó tránh biến phỏng đoán thành chỉ dẫn sai cho mùa sau.',
          'Cũng nên ghi điều bất thường có lợi. Một bụi ở góc trông ổn hơn trong một đợt khô có thể dẫn đến câu hỏi về bóng hoặc đất ở góc ấy. Hiện tượng khác đi là dữ liệu dù chưa giải thích được. Nếu dùng ảnh, chụp từ khoảng cách gần giống lần trước để dễ so và giữ chú thích thời gian.',
        ] },
        { title: 'Nhìn lại từ đầu đến cuối bằng vài dấu mốc', paragraphs: [
          'Khi tới mốc đã chọn, đọc các ngày gieo, lần thấy đổi rõ và lần thu hái hoặc kết thúc. Ghi thời gian, số lượng nếu đã đo, và ngôn từ phù hợp khi chỉ ước chừng. “Một rổ nhỏ” là đủ cho bữa nhà nếu dùng nhất quán. Nếu muốn chia sẻ con số với người khác, nói rõ cách đếm. Một mùa có thể có nhiều lần thu, mình có thể đánh dấu từng lần.',
          'Với cây chỉ theo dõi lá hoặc độ che phủ, dùng cùng một cách ghi từ đầu. Chẳng hạn đếm số chậu còn khỏe hoặc ghi những vùng còn trống trên sơ đồ. Mục tiêu là xem lại câu hỏi đã đặt. Thứ không được đo ở đầu mùa có thể trở thành bài học để chuẩn bị ở mùa sau.',
        ] },
        { title: 'Viết điều giữ, điều đổi và điều chưa rõ', paragraphs: [
          'Giữ một điều đã hữu ích, như vị trí có thể đi lại thuận để chăm. Chọn một điều muốn đổi, như cách nhận biết khi cần kiểm tra ẩm ở một góc. Sau đó giữ một điều chưa rõ, chẳng hạn một thay đổi đến từ thời tiết hay cách chăm. Ba dòng này có thể đứng ở trang cuối để lần sau đọc được ngay trước khi quyết định.',
          'Nếu muốn trao đổi trong nhóm làm vườn, chỉ chia sẻ phần mọi người có thể dùng, như mốc thời gian và một câu hỏi cho mùa tới. Hỏi người khác có nhận ra điều giống vậy ở chỗ của họ không. Hai khu vườn có điều kiện khác nhau, nên kinh nghiệm từ một nơi có thể là gợi ý để quan sát thêm. Tờ sổ vẫn mang theo điều kiện cụ thể của nơi mình ghi.',
        ] },
        { title: 'Để mùa sau có chỗ bắt đầu', paragraphs: [
          'Lưu sơ đồ ở trang đầu, hình ảnh gắn với ngày và ba dòng tổng kết ở trang cuối. Khi bắt đầu một vòng mới, quay lại mốc đã chọn trước và thay một điều mình thực sự muốn biết. Có thể mùa tới mình lại giữ cách cũ để xem nhịp có lặp lại không. Có thể thử một điều mới ở một góc nhỏ rồi so sánh.',
          'Sổ không cần cân xứng qua từng tuần. Một trang có nhiều chữ lúc cây đổi nhanh, một trang chỉ có ngày và một đường gạch. Đến khi trao lại luống, mấy dòng giữ được đường đi của công việc. Mình có thể mở sổ ra để chăm tiếp, hoặc đặt một câu hỏi cho thử nghiệm như chương kế tiếp.',
        ] },
        { title: 'Ví dụ một trang tổng kết sau lần thu đầu', paragraphs: [
          'Hai chậu rau cạnh cửa. Bắt đầu tuần đầu tháng. Chậu sát tường được chuyển một lần sau đợt mưa, lần sau cần ghi ngày chuyển rõ hơn. Thu được một rổ nhỏ từ cả hai, dùng cho một bữa. Giữ việc chụp ảnh cuối tuần. Đổi vị trí của một chậu trong vòng sau nếu chỗ mới phù hợp. Chưa rõ chậu nào ra lá nhanh hơn vì mình đã không ghi số lá từ đầu. Một trang như vậy đủ để mùa sau sửa cách quan sát.',
        ] },
      ],
      practice: { title: 'Theo dõi một chỗ đến mốc đã chọn', steps: [
        'Ghi tên góc vườn, cây, ngày bắt đầu và mốc kết thúc.',
        'Mỗi lần đáng nhớ, ghi điều kiện, việc đã làm, dấu hiệu thấy được và câu hỏi.',
        'Đến mốc kết thúc, nhìn lại một thay đổi lớn, một điều lặp lại và lần thu nếu có.',
        'Ghi một điều giữ, một điều muốn đổi và một điều chưa biết. Lưu để mùa sau tìm lại được.',
      ] },
      note: 'Ghi rõ khoảng thời gian thiếu dữ liệu và mức độ ước chừng nếu muốn dùng sổ để so sánh giữa các mùa.',
    },
    en: {
      category: 'Nature',
      title: 'Keeping a Journal Through a Season in the Garden',
      description: 'Follow one bed or group of pots through a cycle and use the record to decide what to keep or test next.',
      introduction: 'A harvest basket may bring back the beginning of a season while the weeks in between are hazy. A small record can keep observations that matter for the next cycle.',
      sections: [
        { title: 'Choose a spot and two milestones', paragraphs: [
          'Name a bed or a pair of pots. Note the plants, their starting condition and the date. Pick a milestone you can recognise, such as the first harvest or handing the bed back to someone else.',
        ] },
        { title: 'Record notable visits briefly', paragraphs: [
          'Write date, weather, action, observation and question. “Rain in the afternoon, no extra watering, soil near the wall still looked damp, check again tomorrow.” A photograph from the same place can complement the note.',
        ] },
        { title: 'Keep gaps visible', paragraphs: [
          'Record when you were away or when a detail is unknown. Note when a seedling failed or when one area did unexpectedly well. Treat explanations as questions until you have evidence for them.',
        ] },
        { title: 'Review milestones and measurements', paragraphs: [
          'Look back at the dates of planting, any clear change and the endpoint. If you measured, use the same units. If you can only report a small basket, record that as an estimate.',
        ] },
        { title: 'Keep, change, wonder', paragraphs: [
          'Write one thing that worked, one thing you want to change and one question you could investigate. Include the conditions if you share the record with another gardener.',
        ] },
        { title: 'Leave yourself a clear starting point', paragraphs: [
          'Save the map, dated entries and summary together. When a new season arrives, use the old question to decide what to observe. You may want to try just one small change.',
        ] },
      ],
      practice: { title: 'Follow one garden corner to its milestone', steps: [
        'Name the corner and its start and end markers.',
        'Record the most useful visits.',
        'Review one change and one repeating condition at the endpoint.',
        'Save one thing to keep, one to change and one question.',
      ] },
      note: 'Mark missing visits and estimates openly when comparing seasons.',
    },
  }),
  libraryChapter({
    slug: 'one-small-garden-trial',
    viSlug: 'tu-quan-sat-den-mot-thu-nghiem-nho-trong-vuon',
    photo: '8080788',
    topic: 'thien-nhien',
    figures: [{ ref: 'pixabay:2774706', after: 2 }, { ref: 'album:seedling-coconut-shell', after: 5 }],
    related: ['observing-sun-wind-and-water', 'keeping-a-garden-season-journal', 'mindful-gardening'],
    vi: {
      category: 'Thiên nhiên',
      title: 'Từ quan sát đến một thử nghiệm nhỏ trong vườn',
      description: 'Chọn một câu hỏi về cách chăm, so hai điều kiện gần giống nhau và dùng kết quả để quyết định bước thử tiếp.',
      introduction: 'Sau vài lần nhìn vườn, mình nhận ra chậu ở gần mép hiên cần để ý nước nhiều hơn. Có thể vì nắng, gió, vị trí hoặc vì chính cái chậu khác. Một thử nghiệm nhỏ bắt đầu bằng việc chọn điều có thể thay đổi mà không làm cả vườn chịu rủi ro. Mình có thể theo dõi hai chậu tương đương và đổi vị trí của một chậu, rồi ghi bằng cùng một cách. Điều tìm được sẽ trả lời một câu hỏi trong một góc vườn cụ thể.',
      sections: [
        { title: 'Đặt câu hỏi đủ nhỏ để kiểm tra', paragraphs: [
          '“Làm sao để vườn tốt hơn?” có thể mở nhiều hướng. Trong lần thử đầu, hỏi điều mình đã nhìn thấy và còn có thể xem lại. “Hai chậu cùng loại đặt ở hai chỗ khác nhau dưới hiên có khác nhau về mức ẩm quan sát được trước lần tưới chiều không?” Câu đó cho biết sẽ xem hai vị trí, lúc nào và chú ý dấu hiệu gì.',
          'Mình có thể chọn một câu hỏi khác như “tờ ghi chép đặt cạnh dụng cụ có giúp cả nhóm ghi ngày tưới dễ hơn không?”. Điều thử không nhất thiết là làm gì lên cây. Một thay đổi trong cách quan sát hoặc chia việc cũng có thể giúp vườn. Chọn câu hỏi có tác động vừa sức và điều mình có quyền thay đổi.',
        ] },
        { title: 'Tạo hai điều kiện giống nhau ở phần có thể giữ', paragraphs: [
          'Ví dụ, chọn hai chậu gần giống về kích cỡ, loại cây và giá thể. Ghi tình trạng ban đầu, chọn hai vị trí phù hợp với cây. Giữ cách chăm thường dùng ở cả hai, rồi ghi lượng hay giờ tưới nếu có thể. Chỗ đặt là điều cần xem trong lần này. Nếu chậu ban đầu đã khác rõ, ghi lại và chọn cặp phù hợp hơn nếu làm được.',
          'Đặt tên A và B trên sơ đồ, đánh dấu vị trí và kiểm tra cùng một thời điểm. Khi có mưa, có người tưới thêm hoặc chậu bị dịch, ghi việc ấy. Trong thực tế hai chỗ khác nhau có nhiều yếu tố cùng thay đổi, kể cả nắng lẫn gió. Kết quả sẽ nói về hai cách đặt cụ thể này. Nếu muốn xem riêng gió, cần một cách thử khác.',
        ] },
        { title: 'Chọn dấu hiệu sẽ theo dõi trước khi bắt đầu', paragraphs: [
          'Hãy chọn một cách ghi có thể lặp, chẳng hạn quan sát bằng cùng dấu hiệu ở một vị trí tương đương trong mỗi chậu, luôn vào lúc trước khi tưới. Có thể thêm ảnh hai chậu từ một góc cố định. Nếu dùng thang “còn ẩm, hơi khô, khô” thì đặt trước ý nghĩa từng mức theo cách mình có thể nhận ra. Đây là ghi nhận tương đối trong buổi quan sát, chưa phải số đo chính xác.',
          'Quy định trước lúc dừng. Chẳng hạn theo dõi vài buổi trong điều kiện bình thường, dừng sớm nếu có dấu hiệu cây cần chăm theo nhu cầu. Nếu người khác trông vườn một ngày, nói họ cứ chăm như cần và ghi lại thay đổi. Việc giữ các chậu được chăm phù hợp quan trọng hơn đủ số lần ghi.',
        ] },
        { title: 'Dành chỗ cho thời tiết và điều ngoài dự kiến', paragraphs: [
          'Giả sử buổi thứ hai mưa lớn và cả hai chậu nhìn ướt như nhau. Đánh dấu ngày mưa. Buổi thứ ba một chậu được chuyển để nhường lối. Ghi nó đã ở đâu và mất bao lâu. Những sự kiện này giúp mình đọc đúng sổ. Có thể cần bỏ kết luận từ lần đó hoặc bắt đầu một lượt theo dõi mới với điều kiện ổn định hơn.',
          'Khi kết quả chưa rõ, xem mình đã dùng cùng mức ghi ở hai chậu chưa, có so vào cùng thời điểm không, và thời tiết có khác nhiều giữa các ngày không. Có khi phát hiện cách đo chưa đủ rõ. Một thử nghiệm nhỏ có thể thành công ở việc tìm ra cách ghi tốt hơn, rồi để câu hỏi chính mở cho lần tiếp theo.',
        ] },
        { title: 'Nói về kết quả bằng những gì mình đã thấy', paragraphs: [
          'Sau vài lượt, có thể ghi “trong ba buổi trời khô, chậu sát mép hiên trông khô hơn vào hai lần”. Câu ấy nói về số lần thực sự quan sát. Mình có thể thêm rằng có một hôm người nhà tưới trước giờ ghi và để hôm đó riêng. Tránh dùng kết quả nhỏ để kết luận điều gì luôn đúng với mọi cây hay mọi mùa.',
          'Cân nhắc chi phí và công. Nếu một chỗ có vẻ hợp nhưng xa lối chăm, mình có thể quan sát thêm xem lịch tưới nào thực tế. Nếu hai chỗ không khác đủ để mình thay đổi, kết quả ấy cũng có ích. Chọn giữ bố trí cũ, thử lại vào lúc khác hoặc đặt câu hỏi hẹp hơn. Ghi lý do đủ để lần sau biết mình đã quyết dựa trên đâu.',
        ] },
        { title: 'Đưa điều học được vào một quyết định nhỏ', paragraphs: [
          'Chương trước giữ ký ức về cả mùa, chương này tách ra một câu hỏi. Khi kết thúc, thêm vào sổ mùa vài dòng về hai điều kiện, dấu hiệu đã chọn và điều muốn làm tiếp. Nếu cùng chăm, chia sẻ bằng một câu quan sát và một ảnh nếu có. Hỏi người khác xem họ có để ý thay đổi nào mình bỏ sót.',
          'Một ví dụ chốt sổ là “giữ cả hai chậu ở chỗ cũ, kiểm tra chậu sát mép hiên sớm hơn vài buổi khô, sau đó so lại”. Việc tiếp theo có thể chỉ là nhìn lại thời điểm cần chăm. Từ một chậu, mình học được cách đặt câu hỏi nhỏ, nhìn kỹ hơn và thay một điều có thể điều chỉnh. Cách ấy có thể theo mình sang một luống khác hoặc vào mùa kế tiếp.',
        ] },
        { title: 'Khi chỉ có một góc để thử', paragraphs: [
          'Có thể ghi tình trạng trước và sau của cùng một chậu ở hai tuần. Điều kiện thời tiết và cây đã lớn thêm, nên so sánh này khác với nhìn hai chậu cùng lúc. Hãy ghi giới hạn ấy. Mình vẫn có thể học về cách chăm chậu đó, rồi quan sát thêm khi có hai vị trí tương tự. Sổ chỉ nên đòi những điều mình có thể quan sát và có chỗ để làm lại.',
        ] },
      ],
      practice: { title: 'Một câu hỏi, một thay đổi và một điểm dừng', steps: [
        'Ghi câu hỏi bằng hai vị trí hoặc hai cách chăm cụ thể. Chọn phạm vi nhỏ, có quyền thay đổi.',
        'Ghi điều kiện ban đầu và chọn một dấu hiệu quan sát ở cùng thời điểm.',
        'Giữ phần còn lại gần như cũ. Ghi ngoại lệ và dừng khi cây cần chăm khác.',
        'Viết vài dòng về kết quả và một việc sẽ giữ, thử lại hoặc quan sát tiếp.',
      ] },
      note: 'Đây là thử nghiệm quan sát có quy mô nhỏ. Chăm cây theo nhu cầu và giữ các quyết định lớn cho khi có thêm thông tin.',
    },
    en: {
      category: 'Nature',
      title: 'From Observation to One Small Garden Trial',
      description: 'Compare one manageable change and let your observations guide the next small decision.',
      introduction: 'One pot near the edge of the veranda seems to dry sooner. The difference could have several causes. Ask a question you can investigate in a small area without putting the rest of the garden at risk.',
      sections: [
        { title: 'Ask a question about a specific condition', paragraphs: [
          '“Do two similar pots in these two locations look different before afternoon watering?” names what you want to compare. You could also test a practical change, such as whether a note beside the tools makes it easier to record watering.',
        ] },
        { title: 'Keep the other conditions as similar as you can', paragraphs: [
          'Use similar pots and plants and record their starting condition. Label them and note any exceptions to usual care. A change of position may change light and wind together. Limit conclusions to the placements you actually compared.',
        ] },
        { title: 'Choose a repeatable sign and stopping point', paragraphs: [
          'Use the same kind of observation on both pots at the same time. Keep photographs comparable if you use them. Decide how many visits are practical. Stop early if a plant needs different care.',
        ] },
        { title: 'Record interruptions', paragraphs: [
          'Mark a heavy rain, an extra watering or a pot moved to clear a route. If the record is too uneven, improve the observation method before drawing conclusions.',
        ] },
        { title: 'Report what the small comparison shows', paragraphs: [
          '“On two of three dry afternoons, the edge pot looked drier” is an observation with limits. A small trial can suggest another question. It may also show that you are comfortable keeping the current arrangement.',
        ] },
        { title: 'Make one practical decision', paragraphs: [
          'Add the comparison to your season journal. If you only have one pot, compare before and after carefully and note changes in weather and plant growth. Leave yourself a small question to come back to.',
        ] },
      ],
      practice: { title: 'Design a small garden comparison', steps: [
        'Write a question and choose one manageable change.',
        'Record the starting conditions and choose a sign to observe.',
        'Record disruptions and keep care appropriate.',
        'Summarise the observation and choose one next action.',
      ] },
      note: 'This small observation is specific to your site. Collect more information before making larger changes.',
    },
  }),
];
