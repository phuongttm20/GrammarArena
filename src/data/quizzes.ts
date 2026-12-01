import type { QuizDefinition } from '../types/quiz.ts';

export const QUIZZES: QuizDefinition[] = [
  {
    id: 'basic-1',
    levelNumber: 1,
    difficulty: 'Cơ bản',
    title: 'Bài 1: Nền Tảng Ngữ Pháp & Bữa Sáng Hằng Ngày',
    subtitle: 'Làm quen thì Hiện tại đơn, Hiện tại tiếp diễn, Đại từ sở hữu và từ vựng đồ ăn cơ bản',
    description:
      'Phù hợp để khởi động lớp học. Học viên rèn phản xạ chia động từ ở hiện tại, phân biệt đại từ sở hữu (mine, yours, hers...) và gọi tên các món ăn quen thuộc.',
    imageUrl: '/src/assets/images/quiz_level_basic_1796117215892.jpg',
    topicsSummary: [
      'Hiện tại đơn',
      'Hiện tại tiếp diễn',
      'Đại từ sở hữu',
      'Từ vựng ăn uống',
    ],
    defaultTimeSec: 20,
    questions: [
      {
        id: 'b1-q1',
        topic: 'Hiện tại đơn',
        question: 'My sister usually ______ a cup of green tea before breakfast.',
        options: ['drink', 'drinks', 'is drinking', 'drank'],
        correctIndex: 1,
        timeLimitSec: 20,
        explanationVi:
          'Dấu hiệu "usually" chỉ thói quen hằng ngày -> dùng thì Hiện tại đơn. Chủ ngữ số ít "My sister" nên động từ thêm "-s": drinks.',
      },
      {
        id: 'b1-q2',
        topic: 'Hiện tại tiếp diễn',
        question: 'Look! The chef ______ fresh tomato soup in the kitchen right now.',
        options: ['cooks', 'cook', 'is cooking', 'cooked'],
        correctIndex: 2,
        timeLimitSec: 20,
        explanationVi:
          'Có dấu hiệu "Look!" và "right now" diễn tả hành động đang xảy ra tại thời điểm nói -> dùng Hiện tại tiếp diễn: is cooking.',
      },
      {
        id: 'b1-q3',
        topic: 'Đại từ sở hữu',
        question: 'This sandwich belongs to me. It is ______.',
        options: ['my', 'me', 'mine', 'I'],
        correctIndex: 2,
        timeLimitSec: 20,
        explanationVi:
          'Sau động từ "is" không có danh từ theo sau, ta dùng đại từ sở hữu "mine" (= my sandwich) thay cho tính từ sở hữu "my".',
      },
      {
        id: 'b1-q4',
        topic: 'Từ vựng ăn uống',
        question: 'After running for 30 minutes, I feel really ______. Can I have some cold water?',
        options: ['hungry', 'thirsty', 'crispy', 'salty'],
        correctIndex: 1,
        timeLimitSec: 20,
        explanationVi:
          '"Thirsty" nghĩa là khát nước (phù hợp với vế sau xin nước lạnh). "Hungry" là đói bụng, "crispy" là giòn, "salty" là mặn.',
      },
      {
        id: 'b1-q5',
        topic: 'Hiện tại đơn',
        question: '______ your parents eat dinner at home on Sundays?',
        options: ['Do', 'Does', 'Are', 'Is'],
        correctIndex: 0,
        timeLimitSec: 20,
        explanationVi:
          'Câu hỏi thì Hiện tại đơn với động từ thường "eat" và chủ ngữ số nhiều "your parents" -> mượn trợ động từ "Do".',
      },
      {
        id: 'b1-q6',
        topic: 'Hiện tại tiếp diễn',
        question: 'Be quiet, please! The baby ______ at the moment.',
        options: ['sleeps', 'sleep', 'is sleeping', 'will sleep'],
        correctIndex: 2,
        timeLimitSec: 20,
        explanationVi:
          '"Be quiet!" và "at the moment" là dấu hiệu hành động đang diễn ra ngay lúc nói -> dùng Hiện tại tiếp diễn: is sleeping.',
      },
      {
        id: 'b1-q7',
        topic: 'Đại từ sở hữu',
        question: 'Anna forgot her lunchbox, so I shared ______ with her.',
        options: ['my', 'mine', 'ours', 'her'],
        correctIndex: 1,
        timeLimitSec: 20,
        explanationVi:
          '"Tôi đã chia sẻ hộp cơm của tôi với cô ấy" -> không lặp lại danh từ "lunchbox", dùng đại từ sở hữu "mine".',
      },
      {
        id: 'b1-q8',
        topic: 'Từ vựng ăn uống',
        question: 'Excuse me, could we see the ______, please? We want to order lunch.',
        options: ['recipe', 'menu', 'kitchen', 'fork'],
        correctIndex: 1,
        timeLimitSec: 20,
        explanationVi:
          '"Menu" là thực đơn để xem và gọi món tại nhà hàng. "Recipe" là công thức nấu ăn, "fork" là cái nĩa.',
      },
      {
        id: 'b1-q9',
        topic: 'Hiện tại đơn',
        question: 'Water ______ at 100 degrees Celsius.',
        options: ['boils', 'is boiling', 'boil', 'boiled'],
        correctIndex: 0,
        timeLimitSec: 20,
        explanationVi:
          'Sự thật hiển nhiên, chân lý khoa học luôn chia ở thì Hiện tại đơn. "Water" là danh từ không đếm được (số ít) -> boils.',
      },
      {
        id: 'b1-q10',
        topic: 'Đại từ sở hữu',
        question: 'Is that blue coffee mug ______ or David’s?',
        options: ['your', 'you', 'yours', 'yourselves'],
        correctIndex: 2,
        timeLimitSec: 20,
        explanationVi:
          'Đứng cuối vế câu hỏi, thay thế cho "your coffee mug", ta dùng đại từ sở hữu "yours".',
      },
      {
        id: 'b1-q11',
        topic: 'Hiện tại tiếp diễn',
        question: 'Why ______ you wearing a coat inside the warm café?',
        options: ['do', 'are', 'is', 'does'],
        correctIndex: 1,
        timeLimitSec: 20,
        explanationVi:
          'Động từ chính dạng V-ing ("wearing") đi với chủ ngữ "you" -> cần động từ to be "are" trong thì Hiện tại tiếp diễn.',
      },
      {
        id: 'b1-q12',
        topic: 'Từ vựng ăn uống',
        question: 'This strawberry cake tastes ______. Everyone loves it!',
        options: ['delicious', 'bitter', 'sour', 'spicy'],
        correctIndex: 0,
        timeLimitSec: 20,
        explanationVi:
          '"Delicious" nghĩa là ngon tuyệt (phù hợp với "Everyone loves it!"). "Bitter" là đắng, "sour" là chua, "spicy" là cay.',
      },
    ],
  },
  {
    id: 'intermediate-2',
    levelNumber: 2,
    difficulty: 'Trung cấp',
    title: 'Bài 2: Dòng Thời Gian & Bữa Tối Bistro',
    subtitle: 'Kết hợp Quá khứ đơn, Quá khứ tiếp diễn, Hiện tại hoàn thành, Tương lai đơn & ẩm thực',
    description:
      'Thử thách khả năng chuyển đổi linh hoạt giữa các mốc thời gian quá khứ, hiện tại hoàn thành và tương lai kèm từ vựng gọi món nhà hàng.',
    imageUrl: '/src/assets/images/quiz_level_intermediate_1796117215928.jpg',
    topicsSummary: [
      'Quá khứ đơn',
      'Quá khứ tiếp diễn',
      'Hiện tại hoàn thành',
      'Tương lai đơn',
      'Đại từ sở hữu',
      'Từ vựng ăn uống',
    ],
    defaultTimeSec: 20,
    questions: [
      {
        id: 'i2-q1',
        topic: 'Quá khứ đơn',
        question: 'Last night, we ______ at an Italian bistro near the river.',
        options: ['eat', 'ate', 'have eaten', 'were eating'],
        correctIndex: 1,
        timeLimitSec: 20,
        explanationVi:
          'Dấu hiệu thời gian xác định trong quá khứ "Last night" -> dùng thì Quá khứ đơn. Quá khứ của "eat" là "ate".',
      },
      {
        id: 'i2-q2',
        topic: 'Quá khứ tiếp diễn',
        question: 'I ______ dinner when the lights suddenly went out.',
        options: ['cooked', 'am cooking', 'was cooking', 'have cooked'],
        correctIndex: 2,
        timeLimitSec: 20,
        explanationVi:
          'Hành động đang diễn ra trong quá khứ (was cooking) thì có hành động khác xen vào (went out) -> dùng Quá khứ tiếp diễn.',
      },
      {
        id: 'i2-q3',
        topic: 'Hiện tại hoàn thành',
        question: 'Have you ______ tried Vietnamese pho in Hanoi?',
        options: ['yet', 'ever', 'ago', 'yesterday'],
        correctIndex: 1,
        timeLimitSec: 20,
        explanationVi:
          'Câu hỏi trải nghiệm ở thì Hiện tại hoàn thành ("Have you ... tried?") dùng trạng từ "ever" (đã từng).',
      },
      {
        id: 'i2-q4',
        topic: 'Tương lai đơn',
        question: 'Look at the dark clouds! Wait, I think I ______ an umbrella and stay in for coffee.',
        options: ['take', 'took', 'will take', 'am taking'],
        correctIndex: 2,
        timeLimitSec: 20,
        explanationVi:
          'Quyết định tức thời ngay lúc nói ("Wait, I think I...") dùng thì Tương lai đơn: will take.',
      },
      {
        id: 'i2-q5',
        topic: 'Từ vựng ăn uống',
        question: 'Before the main course, we ordered garlic bread as an ______.',
        options: ['appetizer', 'dessert', 'ingredient', 'bill'],
        correctIndex: 0,
        timeLimitSec: 20,
        explanationVi:
          '"Appetizer" là món khai vị (dùng trước món chính "main course"). "Dessert" là món tráng miệng, "ingredient" là nguyên liệu.',
      },
      {
        id: 'i2-q6',
        topic: 'Đại từ sở hữu',
        question: 'Our table is by the window, and ______ is next to the garden.',
        options: ['their', 'them', 'theirs', 'they'],
        correctIndex: 2,
        timeLimitSec: 20,
        explanationVi:
          'Thay thế cho "their table" để tránh lặp từ, ta dùng đại từ sở hữu "theirs".',
      },
      {
        id: 'i2-q7',
        topic: 'Hiện tại hoàn thành',
        question: 'She has worked as a pastry chef ______ 2019.',
        options: ['for', 'since', 'in', 'from'],
        correctIndex: 1,
        timeLimitSec: 20,
        explanationVi:
          'Trong thì Hiện tại hoàn thành, "since" đi với mốc thời gian cụ thể (2019), còn "for" đi với khoảng thời gian.',
      },
      {
        id: 'i2-q8',
        topic: 'Quá khứ tiếp diễn',
        question: 'At 8 p.m. yesterday, my brother and I ______ a cooking show on TV.',
        options: ['watched', 'watch', 'were watching', 'have watched'],
        correctIndex: 2,
        timeLimitSec: 20,
        explanationVi:
          'Có giờ cụ thể trong quá khứ ("At 8 p.m. yesterday") -> hành động đang diễn ra tại thời điểm đó -> Quá khứ tiếp diễn: were watching.',
      },
      {
        id: 'i2-q9',
        topic: 'Quá khứ đơn',
        question: 'Did the waiter ______ you the wrong glass of orange juice?',
        options: ['bring', 'brought', 'brings', 'bringing'],
        correctIndex: 0,
        timeLimitSec: 20,
        explanationVi:
          'Trong câu nghi vấn Quá khứ đơn đã có trợ động từ "Did", động từ chính trở về nguyên mẫu: bring.',
      },
      {
        id: 'i2-q10',
        topic: 'Tương lai đơn',
        question: 'I promise I ______ the groceries on my way home tonight.',
        options: ['buy', 'bought', 'will buy', 'have bought'],
        correctIndex: 2,
        timeLimitSec: 20,
        explanationVi:
          'Lời hứa ("I promise...") luôn sử dụng thì Tương lai đơn: will buy.',
      },
      {
        id: 'i2-q11',
        topic: 'Đại từ sở hữu',
        question: 'This iced latte isn’t yours. Ask Lisa if it is ______.',
        options: ['her', 'she', 'hers', 'herself'],
        correctIndex: 2,
        timeLimitSec: 20,
        explanationVi:
          'Sau động từ "is" để chỉ "ly latte của cô ấy" mà không lặp danh từ -> dùng đại từ sở hữu "hers".',
      },
      {
        id: 'i2-q12',
        topic: 'Từ vựng ăn uống',
        question: 'Tom doesn’t eat meat or fish, so he always chooses ______ dishes.',
        options: ['vegetarian', 'roasted', 'seafood', 'grilled beef'],
        correctIndex: 0,
        timeLimitSec: 20,
        explanationVi:
          '"Vegetarian" nghĩa là đồ chay / thuộc về người ăn chay (không ăn thịt hoặc cá).',
      },
    ],
  },
  {
    id: 'advanced-3',
    levelNumber: 3,
    difficulty: 'Nâng cao',
    title: 'Bài 3: Thử Thách Toàn Diện & Ẩm Thực Tinh Hoa',
    subtitle: 'Bẫy phối hợp thì (Stative Verbs, Present Perfect vs Past Simple), sở hữu kép & từ vựng nâng cao',
    description:
      'Dành cho học viên bứt phá điểm tối đa: phân biệt sắc thái tinh tế giữa các thì, cấu trúc "a friend of mine" và từ vựng ẩm thực cao cấp.',
    imageUrl: '/src/assets/images/quiz_level_advanced_1796117215951.jpg',
    topicsSummary: [
      'Hiện tại đơn',
      'Hiện tại tiếp diễn',
      'Hiện tại hoàn thành',
      'Quá khứ đơn',
      'Quá khứ tiếp diễn',
      'Tương lai đơn',
      'Đại từ sở hữu',
      'Từ vựng ăn uống',
    ],
    defaultTimeSec: 25,
    questions: [
      {
        id: 'a3-q1',
        topic: 'Hiện tại đơn',
        question: 'This mushroom risotto ______ amazing right now—did you add truffle oil?',
        options: ['is smelling', 'smells', 'smelled', 'has smelled'],
        correctIndex: 1,
        timeLimitSec: 25,
        explanationVi:
          'Động từ tri giác/trạng thái (stative verb) "smell" khi mang nghĩa "có mùi như thế nào" không chia tiếp diễn dù có "right now" -> dùng Hiện tại đơn: smells.',
      },
      {
        id: 'a3-q2',
        topic: 'Hiện tại tiếp diễn',
        question: 'Our head chef ______ the new seasonal soup to check if it needs more salt.',
        options: ['tastes', 'is tasting', 'tasted', 'will taste'],
        correctIndex: 1,
        timeLimitSec: 25,
        explanationVi:
          'Ở đây "taste" mang nghĩa hành động chủ động "đang nếm thử", nên chia được ở Hiện tại tiếp diễn: is tasting.',
      },
      {
        id: 'a3-q3',
        topic: 'Hiện tại hoàn thành',
        question: 'He ______ three Michelin-starred restaurants since he moved to Paris.',
        options: ['visited', 'was visiting', 'has visited', 'visits'],
        correctIndex: 2,
        timeLimitSec: 25,
        explanationVi:
          'Mệnh đề "since + Quá khứ đơn" (since he moved) nối kết hành động kéo dài từ quá khứ tới hiện tại -> mệnh đề chính dùng Hiện tại hoàn thành: has visited.',
      },
      {
        id: 'a3-q4',
        topic: 'Quá khứ đơn',
        question: 'How long ago ______ the bakery on Maple Street close down?',
        options: ['has', 'was', 'did', 'does'],
        correctIndex: 2,
        timeLimitSec: 25,
        explanationVi:
          'Cụm "How long ago" hỏi về mốc thời gian đã chấm dứt trong quá khứ -> bắt buộc dùng Quá khứ đơn (trợ động từ "did"), không dùng Hiện tại hoàn thành.',
      },
      {
        id: 'a3-q5',
        topic: 'Quá khứ tiếp diễn',
        question: 'While the guests ______ sparkling water, the waiters were arranging the main course.',
        options: ['drank', 'were drinking', 'have drunk', 'drink'],
        correctIndex: 1,
        timeLimitSec: 25,
        explanationVi:
          '"While" diễn tả hai hành động xảy ra song song cùng lúc trong quá khứ -> cả hai vế đều chia Quá khứ tiếp diễn: were drinking.',
      },
      {
        id: 'a3-q6',
        topic: 'Đại từ sở hữu',
        question: 'A colleague of ______ recommended this organic tea shop.',
        options: ['me', 'my', 'mine', 'I'],
        correctIndex: 2,
        timeLimitSec: 25,
        explanationVi:
          'Cấu trúc sở hữu kép "a + danh từ + of + đại từ sở hữu" (một đồng nghiệp của tôi) -> bắt buộc dùng "mine": A colleague of mine.',
      },
      {
        id: 'a3-q7',
        topic: 'Từ vựng ăn uống',
        question: 'Fresh salmon, avocado, and quinoa make a very ______ lunch packed with vitamins.',
        options: ['nutritious', 'greasy', 'stale', 'bland'],
        correctIndex: 0,
        timeLimitSec: 25,
        explanationVi:
          '"Nutritious" nghĩa là giàu dinh dưỡng. "Greasy" là nhiều dầu mỡ, "stale" là ôi/thiu/cũ, "bland" là nhạt nhẽo.',
      },
      {
        id: 'a3-q8',
        topic: 'Tương lai đơn',
        question: 'We don’t have enough flour for the cake. Don’t worry, I ______ to the market.',
        options: ['am going to run', 'will run', 'ran', 'have run'],
        correctIndex: 1,
        timeLimitSec: 25,
        explanationVi:
          'Quyết định tự phát ngay tại thời điểm nói để giải quyết tình huống phát sinh ("Don’t worry, I...") -> dùng Tương lai đơn: will run.',
      },
      {
        id: 'a3-q9',
        topic: 'Hiện tại hoàn thành',
        question: 'This is the most flavorful Thai curry I ______!',
        options: ['ever ate', 'am ever eating', 'have ever eaten', 'will ever eat'],
        correctIndex: 2,
        timeLimitSec: 25,
        explanationVi:
          'Cấu trúc so sánh nhất đi kèm trải nghiệm ("This is the most ... I ...") luôn dùng Hiện tại hoàn thành với "ever": have ever eaten.',
      },
      {
        id: 'a3-q10',
        topic: 'Đại từ sở hữu',
        question: 'Their presentation on healthy eating was concise, whereas ______ ran five minutes overtime.',
        options: ['our', 'us', 'ours', 'we'],
        correctIndex: 2,
        timeLimitSec: 25,
        explanationVi:
          'Đóng vai trò chủ ngữ thay thế cho "our presentation", ta phải dùng đại từ sở hữu "ours".',
      },
      {
        id: 'a3-q11',
        topic: 'Từ vựng ăn uống',
        question: 'Because the restaurant is always full on Fridays, you should make a ______ in advance.',
        options: ['cuisine', 'reservation', 'beverage', 'garnish'],
        correctIndex: 1,
        timeLimitSec: 25,
        explanationVi:
          '"Make a reservation" nghĩa là đặt bàn trước. "Cuisine" là nền ẩm thực, "beverage" là đồ uống, "garnish" là đồ trang trí món ăn.',
      },
      {
        id: 'a3-q12',
        topic: 'Tương lai đơn',
        question: 'In twenty years, vertical indoor farms ______ probably supply most city restaurants.',
        options: ['will', 'are', 'were', 'have'],
        correctIndex: 0,
        timeLimitSec: 25,
        explanationVi:
          'Dự đoán về tương lai xa kèm trạng từ "probably" ("In twenty years...") -> dùng Tương lai đơn với "will".',
      },
      {
        id: 'a3-q13',
        topic: 'Quá khứ đơn',
        question: 'When I lived in Rome, I ______ espresso every morning before class.',
        options: ['have had', 'was having', 'had', 'have'],
        correctIndex: 2,
        timeLimitSec: 25,
        explanationVi:
          'Thói quen lặp đi lặp lại trong quá khứ đã kết thúc ("When I lived in Rome") -> dùng Quá khứ đơn: had.',
      },
      {
        id: 'a3-q14',
        topic: 'Từ vựng ăn uống',
        question: 'Unlike sweet pastries, cheese scones and herb tarts are popular ______ snacks.',
        options: ['savory', 'sugary', 'undercooked', 'expired'],
        correctIndex: 0,
        timeLimitSec: 25,
        explanationVi:
          '"Savory" nghĩa là có vị mặn/đậm đà (trái nghĩa với "sweet" - ngọt). "Expired" là hết hạn, "undercooked" là nấu chưa chín.',
      },
    ],
  },
];
