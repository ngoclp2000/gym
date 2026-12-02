export const groups = ['Ngực', 'Lưng', 'Vai', 'Tay', 'Đùi & bắp chân', 'Mông & đùi sau', 'Bụng & cơ lõi'];

export const gear = {
  body: 'Không dụng cụ',
  dumbbell: 'Tạ đơn',
  bench: 'Ghế hoặc bục',
  wall: 'Tường',
};

const [chest, back, shoulders, arms, legs, hips, core] = groups;
const ace = (slug) => ({ label: 'ACE Fitness', url: `https://www.acefitness.org/resources/everyone/exercise-library/${slug}/` });
const nasm = (slug) => ({ label: 'NASM', url: `https://www.nasm.org/resource-center/exercise-library/${slug}` });
const rdl = nasm('dumbbell-romanian-deadlift');

function exercise(name, group, muscles, alias, reps, source, cues, options = {}) {
  return {
    name, group, muscles, alias, reps, source, cues,
    equipment: gear[options.gear ?? (options.load ? 'dumbbell' : 'body')],
    icon: options.load ? 'Dumbbell' : group === core ? 'Focus' : group === legs ? 'Footprints' : 'Activity',
    ...options,
  };
}

export const exercises = {
  pushup: exercise('Chống đẩy gối', chest, 'Ngực, tay sau', 'bent knee push-up modified pushup', 8, ace('13/bent-knee-push-up'), [
    'Chống tay hơi rộng hơn vai, đặt gối lên sàn.',
    'Giữ vai, hông và gối thành một đường khi hạ ngực.',
    'Đẩy sàn ra xa để đưa tay về vị trí duỗi.',
  ]),
  full_pushup: exercise('Chống đẩy', chest, 'Ngực, tay sau, vai trước', 'push-up standard pushup hit dat', 10, nasm('push-up'), [
    'Chống tay gần dưới vai và tựa trên mũi chân.',
    'Giữ thân người thẳng khi hạ ngực giữa hai tay.',
    'Đẩy sàn ra xa, không để hông võng.',
  ]),
  incline_pushup: exercise('Chống đẩy tay cao', chest, 'Ngực, tay sau, vai trước', 'incline push-up elevated pushup', 10, nasm('incline-push-up'), [
    'Đặt tay lên thành ghế hoặc bục vững, bước chân lùi.',
    'Giữ thân thẳng, hạ ngực về mép ghế.',
    'Đẩy ghế ra xa để về vị trí đầu.',
  ], { gear: 'bench' }),
  floor_press: exercise('Đẩy tạ ngực trên sàn', chest, 'Ngực, tay sau', 'dumbbell floor press chest press bench press', 10, nasm('single-arm-dumbbell-chest-press'), [
    'Nằm ngửa, co gối, cầm tạ phía trên ngực.',
    'Hạ tạ tới khi cánh tay trên chạm sàn nhẹ, cổ tay thẳng.',
    'Đẩy tạ lên theo phương thẳng đứng và hạ có kiểm soát.',
  ], { load: 'pair', related: true }),
  floor_fly: exercise('Ép ngực tạ đơn trên sàn', chest, 'Ngực, vai trước', 'dumbbell floor fly chest fly', 10, ace('21/lying-chest-fly'), [
    'Nằm ngửa, đưa tạ trên ngực, lòng bàn tay hướng vào nhau.',
    'Mở hai tay sang ngang với khuỷu hơi gập và dừng ở sàn.',
    'Khép tay theo cung tròn, giữ độ gập khuỷu tương đối ổn định.',
  ], { load: 'pair', related: true }),
  squeeze_press: exercise('Đẩy ngực ép hai tạ', chest, 'Ngực, tay sau', 'squeeze press crush press hex press dumbbell', 10, nasm('single-arm-dumbbell-chest-press'), [
    'Nằm ngửa, giữ hai quả tạ sát nhau trên ngực.',
    'Ép nhẹ hai tạ vào nhau khi hạ, gập khuỷu gần sườn.',
    'Đẩy lên, duy trì lực ép và giữ cổ tay thẳng.',
  ], { load: 'pair', related: true }),

  row: exercise('Kéo tạ gập người', back, 'Lưng giữa, xô, tay trước', 'bent over dumbbell row', 10, ace('12/bent-over-row'), [
    'Gập từ hông, hơi chùng gối và để tạ dưới vai.',
    'Kéo khuỷu tay về phía hông, giữ thân người ổn định.',
    'Hạ tạ có kiểm soát đến khi tay duỗi.',
  ], { load: 'pair', related: true }),
  one_arm_row: exercise('Kéo tạ một tay', back, 'Xô, lưng giữa, tay trước', 'single arm row one arm dumbbell row', 10, ace('126/single-arm-row'), [
    'Gập ở hông, tựa tay còn lại lên đùi để tạo điểm tựa.',
    'Kéo khuỷu tay có tạ về hông, giữ hai vai cân.',
    'Hạ tạ chậm, tập đủ số lần rồi đổi bên.',
  ], { load: 'one-hand', perSide: true, related: true }),
  reverse_fly: exercise('Dang tạ gập người', back, 'Vai sau, lưng trên', 'bend over reverse fly rear delt raise', 12, ace('353/reverse-fly'), [
    'Gập hông, để hai tạ rủ xuống và hơi gập khuỷu.',
    'Mở cánh tay sang hai bên tới gần ngang thân.',
    'Hạ chậm và giữ thân ở cùng góc nghiêng.',
  ], { load: 'pair', related: true }),
  pullover: exercise('Đưa tạ ra sau đầu', back, 'Xô, ngực', 'dumbbell floor pullover lying pullover', 10, ace('37/lying-pullovers'), [
    'Nằm ngửa, đỡ một tạ bằng hai tay trên ngực.',
    'Giữ khuỷu hơi gập, đưa tạ vòng ra sau đầu tới tầm kiểm soát.',
    'Kéo tạ về trên ngực, giữ sườn và lưng dưới ổn định.',
  ], { load: 'two-hands', related: true }),
  prone_w: exercise('Nâng tay chữ W nằm sấp', back, 'Lưng trên, vai sau', 'prone W raise scapular stabilization', 10, ace('249/prone-scapular-shoulder-stabilization-series-i-y-t-w-o-formation'), [
    'Nằm sấp, gập khuỷu để cánh tay tạo hình chữ W.',
    'Kéo nhẹ hai bả vai vào nhau và nâng tay khỏi sàn.',
    'Hạ chậm, giữ cổ thẳng theo thân.',
  ]),
  shrug: exercise('Nhún vai với tạ', back, 'Cầu vai, lưng trên', 'dumbbell shrug trapezius traps', 12, ace('75/standing-shrug'), [
    'Đứng thẳng, cầm tạ sát hai bên đùi.',
    'Nâng vai theo hướng lên tai, để tay duỗi.',
    'Hạ vai từ từ về vị trí đầu.',
  ], { load: 'pair', related: true }),

  press: exercise('Đẩy tạ qua đầu', shoulders, 'Vai, tay sau', 'dumbbell overhead shoulder press', 10, ace('71/standing-shoulder-press'), [
    'Nâng tạ ngang vai, siết bụng và giữ lưng ổn định.',
    'Đẩy tạ lên trên đến khi cánh tay gần duỗi thẳng.',
    'Hạ tạ chậm về ngang vai.',
  ], { load: 'pair' }),
  lateral_raise: exercise('Dang tạ ngang vai', shoulders, 'Vai giữa', 'dumbbell lateral raise side lateral delt', 12, ace('26/lateral-raise'), [
    'Cầm tạ sát hai bên, thả lỏng vai và hơi chùng khuỷu.',
    'Dang hai tay sang bên đến ngang vai hoặc thấp hơn.',
    'Hạ có kiểm soát, giữ thân ổn định.',
  ], { load: 'pair' }),
  front_raise: exercise('Nâng tạ trước mặt', shoulders, 'Vai trước', 'dumbbell front raise', 12, ace('54/front-raise'), [
    'Cầm tạ trước đùi, gối hơi chùng.',
    'Nâng hai tạ ra trước đến gần ngang vai.',
    'Hạ chậm, giữ lưng và vai ổn định.',
  ], { load: 'pair' }),
  arnold_press: exercise('Đẩy vai kiểu Arnold', shoulders, 'Vai trước, vai giữa, tay sau', 'arnold press shoulder rotation', 10, ace('71/standing-shoulder-press'), [
    'Giữ tạ trước vai, lòng bàn tay hướng vào mình.',
    'Xoay tay ra ngoài khi đẩy tạ lên qua đầu.',
    'Hạ xuống theo đường cũ, khép khuỷu về trước.',
  ], { load: 'pair', related: true }),
  pike_pushup: exercise('Chống đẩy chữ V', shoulders, 'Vai trước, tay sau, cầu vai', 'pike push-up shoulder pushup', 8, nasm('pike-push-up'), [
    'Chống tay xuống, nâng hông tạo hình chữ V ngược.',
    'Gập khuỷu và hạ đầu về điểm hơi trước hai tay.',
    'Đẩy sàn ra xa, giữ hông cao suốt lượt.',
  ]),

  curl: exercise('Cuốn tạ tay trước', arms, 'Tay trước, cẳng tay', 'dumbbell biceps curl supinated', 12, ace('322/standing-bicep-curl'), [
    'Đứng thẳng, khuỷu sát sườn, lòng bàn tay hướng ra trước.',
    'Gập khuỷu để đưa tạ về vai, giữ cánh tay trên ổn định.',
    'Hạ đến gần duỗi tay với tốc độ đều.',
  ], { load: 'pair' }),
  hammer_curl: exercise('Cuốn tạ kiểu búa', arms, 'Cơ cánh tay, tay trước', 'dumbbell hammer curl neutral curl', 12, ace('10/hammer-curl'), [
    'Cầm tạ hai bên thân, hai lòng bàn tay hướng vào nhau.',
    'Gập khuỷu và giữ cách cầm kiểu búa suốt động tác.',
    'Hạ chậm, tránh lấy đà từ thân.',
  ], { load: 'pair' }),
  kickback: exercise('Duỗi tay sau gập người', arms, 'Tay sau', 'dumbbell triceps kickback', 12, ace('55/triceps-kickback'), [
    'Gập hông và đưa cánh tay trên dọc thân, khuỷu gập.',
    'Duỗi khuỷu để đưa tạ về phía sau.',
    'Gập khuỷu trở lại, giữ cánh tay trên ở cùng góc.',
  ], { load: 'pair' }),
  overhead_extension: exercise('Duỗi tay sau qua đầu', arms, 'Tay sau', 'dumbbell overhead triceps extension', 12, ace('74/triceps-extension'), [
    'Đỡ một tạ bằng hai tay trên đầu, siết bụng.',
    'Giữ cánh tay trên gần tai, gập khuỷu để hạ tạ sau đầu.',
    'Duỗi khuỷu nâng tạ lên, giữ cổ tay ổn định.',
  ], { load: 'two-hands' }),
  lying_extension: exercise('Duỗi tay sau nằm sàn', arms, 'Tay sau', 'lying dumbbell triceps extension skull crusher', 12, ace('36/lying-barbell-triceps-extensions'), [
    'Nằm ngửa, đặt tạ trên vai với lòng bàn tay hướng vào nhau.',
    'Gập khuỷu để hạ hai tạ về hai bên đầu.',
    'Duỗi khuỷu trở lên, giữ cánh tay trên ổn định.',
  ], { load: 'pair', related: true }),
  close_pushup: exercise('Chống đẩy tay hẹp', arms, 'Tay sau, ngực', 'close grip push-up narrow pushup diamond', 8, nasm('push-up'), [
    'Chống tay hẹp hơn vai, tựa trên mũi chân.',
    'Hạ ngực, giữ hai khuỷu sát thân hơn chống đẩy thường.',
    'Đẩy người lên theo một đường thẳng từ vai đến gót.',
  ], { related: true }),

  goblet: exercise('Squat với tạ đơn', legs, 'Đùi trước, mông', 'goblet squat dumbbell', 12, ace('362/goblet-squat'), [
    'Giữ tạ sát ngực, hai chân rộng bằng vai.',
    'Hạ hông chậm, giữ gót chân chạm sàn.',
    'Đẩy qua cả bàn chân để đứng lên.',
  ], { load: 'single' }),
  squat: exercise('Squat không tạ', legs, 'Đùi trước, mông', 'bodyweight squat air squat', 12, ace('135/bodyweight-squat'), [
    'Đứng rộng bằng vai, mũi chân hơi hướng ra ngoài.',
    'Hạ hông, hướng đầu gối theo hướng mũi chân.',
    'Đẩy qua cả bàn chân để đứng dậy.',
  ]),
  lunge: exercise('Chùng chân lùi', legs, 'Đùi trước, mông', 'reverse lunge backward lunge', 10, ace('319/reverse-lunge'), [
    'Bước một chân về sau, giữ hai chân cách nhau ngang hông.',
    'Hạ gối sau về phía sàn và giữ gót chân trước chạm sàn.',
    'Ấn chân trước xuống sàn để quay về, rồi đổi bên.',
  ], { perSide: true }),
  forward_lunge: exercise('Chùng chân tiến', legs, 'Đùi trước, mông', 'forward lunge step forward', 10, ace('94/forward-lunge'), [
    'Bước một chân về trước, giữ thân tương đối thẳng.',
    'Chùng hai gối và giữ cả bàn chân trước trên sàn.',
    'Đẩy chân trước để trở về vị trí đứng, rồi đổi bên.',
  ], { perSide: true }),
  split_squat: exercise('Squat chân trước chân sau', legs, 'Đùi trước, mông', 'split squat stationary lunge', 10, ace('319/reverse-lunge'), [
    'Đứng chân trước chân sau, nhón gót sau.',
    'Giữ hai bàn chân tại chỗ và hạ gối sau thẳng xuống.',
    'Đẩy qua chân trước để đứng lại, tập đủ lần rồi đổi bên.',
  ], { perSide: true, related: true }),
  lateral_lunge: exercise('Chùng chân sang ngang', legs, 'Đùi trước, đùi trong, mông', 'side lateral lunge', 10, ace('364/lateral-lunge'), [
    'Bước ngang, đặt trọn bàn chân bước xuống sàn.',
    'Đẩy hông ra sau về chân bước; chân còn lại duỗi.',
    'Ấn qua chân bước để trở về giữa và đổi bên.',
  ], { perSide: true }),
  calf_raise: exercise('Nhón gót đứng', legs, 'Bắp chân', 'standing calf raise heel raise', 15, ace('51/calf-raises'), [
    'Đứng rộng ngang hông, gối duỗi thoải mái.',
    'Đẩy qua phần trước bàn chân để nhấc hai gót.',
    'Hạ gót từ từ đến sàn.',
  ]),
  wall_sit: exercise('Ngồi tựa tường', legs, 'Đùi trước, mông', 'wall sit wall squat hold', null, { label: 'Mayo Clinic', url: 'https://newsnetwork.mayoclinic.org/discussion/isometric-exercise-using-body-weight-to-lower-blood-pressure/' }, [
    'Dựa lưng vào tường, đưa hai bàn chân ra trước.',
    'Trượt xuống đến độ sâu có thể giữ ổn định.',
    'Giữ cả bàn chân trên sàn và tiếp tục thở đều.',
  ], { gear: 'wall', seconds: 30, static: true }),

  deadlift: exercise('Romanian deadlift', hips, 'Đùi sau, mông', 'rdl dumbbell hip hinge romanian deadlift', 10, rdl, [
    'Cầm tạ trước đùi và hơi chùng gối.',
    'Đẩy hông ra sau, giữ tạ sát chân khi hạ xuống.',
    'Dừng khi đùi sau căng, rồi đưa hông về trước để đứng.',
  ], { load: 'pair' }),
  hinge: exercise('Gập hông', hips, 'Đùi sau, mông', 'good morning hip hinge không tạ', 12, rdl, [
    'Đứng rộng bằng hông, đầu gối hơi chùng.',
    'Đẩy hông ra sau và giữ lưng ở tư thế trung tính.',
    'Đưa hông về vị trí đứng, giữ ngực và hông chuyển động cùng nhau.',
  ], { related: true }),
  bridge: exercise('Nâng hông', hips, 'Mông, đùi sau', 'floor glute bridge', 12, ace('49/glute-bridge'), [
    'Nằm ngửa, co gối, hai bàn chân đặt trên sàn.',
    'Siết mông để nâng hông đến khi vai, hông và gối thẳng hàng.',
    'Hạ hông chậm về sàn.',
  ]),
  single_bridge: exercise('Nâng hông một chân', hips, 'Mông, đùi sau, cơ lõi', 'single leg glute bridge', 10, ace('145/glute-bridge-single-leg-progression'), [
    'Nằm ngửa, co hai gối rồi nhấc một chân.',
    'Đẩy bàn chân còn lại xuống sàn để nâng hông, giữ hai bên hông cân.',
    'Hạ chậm, tập đủ lần rồi đổi chân.',
  ], { perSide: true }),
  side_leg_raise: exercise('Nâng chân ngang nằm nghiêng', hips, 'Mông bên, cơ dạng hông', 'side lying leg raise hip abduction', 12, ace('38/side-lying-hip-abduction'), [
    'Nằm nghiêng, xếp hai hông chồng lên nhau.',
    'Nâng chân trên sang ngang và giữ mũi chân hướng trước.',
    'Hạ chậm, tập đủ lần rồi đổi bên.',
  ], { perSide: true }),
  donkey_kick: exercise('Đá gót ra sau', hips, 'Mông, đùi sau', 'donkey kick quadruped bent knee hip extension', 12, ace('270/quadruped-bent-knee-hip-extensions'), [
    'Chống hai tay và hai gối, giữ lưng trung tính.',
    'Giữ gối gập và nâng đùi một chân về phía sau.',
    'Hạ về gối, tập đủ lần rồi đổi bên.',
  ], { perSide: true }),
  single_rdl: exercise('Romanian deadlift một chân', hips, 'Đùi sau, mông, cơ lõi', 'single leg rdl balance single-leg romanian deadlift', 8, ace('127/single-arm-single-leg-romanian-dead-lift'), [
    'Đứng trên một chân với gối hơi chùng.',
    'Gập hông, đưa chân còn lại ra sau và hạ thân cùng lúc.',
    'Giữ hai bên hông cân khi trở về đứng, rồi đổi bên.',
  ], { perSide: true, related: true }),

  deadbug: exercise('Dead bug', core, 'Cơ bụng, cơ lõi', 'dead bug supine', 8, nasm('dead-bug'), [
    'Nằm ngửa, đưa tay lên và co hông, gối khoảng 90 độ.',
    'Duỗi chậm một chân và cánh tay phía đối diện.',
    'Giữ lưng dưới sát sàn, trở về giữa rồi đổi bên.',
  ], { perSide: true }),
  plank: exercise('Plank cẳng tay', core, 'Cơ bụng, vai', 'forearm plank front plank', null, nasm('plank'), [
    'Tựa lên cẳng tay, đặt khuỷu tay ngay dưới vai.',
    'Duỗi chân và giữ vai, hông, gót chân trên một đường.',
    'Giữ bụng chắc và tiếp tục thở đều.',
  ], { seconds: 25, static: true }),
  side_plank: exercise('Plank nghiêng', core, 'Bụng chéo, mông bên', 'side plank oblique', null, nasm('side-plank'), [
    'Nằm nghiêng, chống khuỷu dưới vai và duỗi hai chân.',
    'Nâng hông để vai, hông và chân thẳng hàng.',
    'Thở đều trong lúc giữ rồi đổi bên.',
  ], { seconds: 20, perSide: true, static: true }),
  bird_dog: exercise('Duỗi tay chân đối bên', core, 'Cơ lõi, mông, lưng dưới', 'bird dog quadruped alternating', 8, nasm('bird-dog'), [
    'Chống tay dưới vai và gối dưới hông.',
    'Duỗi một tay về trước và chân đối diện về sau.',
    'Giữ hông song song với sàn rồi đổi bên.',
  ], { perSide: true }),
  crunch: exercise('Gập bụng ngắn', core, 'Cơ bụng thẳng', 'abdominal crunch curl up', 12, ace('52/crunch'), [
    'Nằm ngửa, co gối và đặt hai chân trên sàn.',
    'Nhấc bả vai bằng cách cuộn phần trên thân về phía sườn dưới.',
    'Hạ chậm, giữ cổ thư giãn.',
  ]),
  reverse_crunch: exercise('Gập bụng ngược', core, 'Cơ bụng thẳng', 'reverse crunch lower abs', 12, ace('76/reverse-crunch'), [
    'Nằm ngửa, co hông và gối, hai tay tựa sàn.',
    'Cuộn xương chậu để nhấc nhẹ hông và đưa gối về phía ngực.',
    'Hạ xuống có kiểm soát, giữ phần trên lưng ổn định.',
  ]),
  mountain_climber: exercise('Leo núi tại chỗ', core, 'Cơ bụng, cơ gập hông, vai', 'mountain climber running plank', 12, ace('258/mountain-climbers'), [
    'Chống hai tay dưới vai ở tư thế plank cao.',
    'Kéo một gối về dưới ngực, giữ hông ổn định.',
    'Duỗi chân trở lại rồi đổi bên.',
  ], { perSide: true }),
};

export function normalizeSearch(value) {
  return value.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

const searchable = Object.entries(exercises).map(([id, item]) => ({
  id, item, text: normalizeSearch([item.name, item.alias, item.group, item.muscles].join(' ')),
}));

export function filterExercises(query, equipment) {
  const terms = normalizeSearch(query).split(' ').filter(Boolean);
  return searchable.filter(({ item, text }) => (
    (!equipment || item.equipment === equipment) && terms.every((term) => text.includes(term))
  ));
}
