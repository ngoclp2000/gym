export const exercises = {
  goblet: {
    name: 'Squat với tạ đơn', group: 'Thân dưới', muscles: 'Đùi trước, mông', equipment: 'Tạ đơn',
    motion: 'squat', load: 'single', reps: 12, icon: 'Dumbbell',
    cues: [
      'Giữ tạ sát ngực, hai chân rộng bằng vai.',
      'Hạ hông chậm, giữ gót chân chạm sàn.',
      'Đẩy qua cả bàn chân để đứng lên.',
    ],
  },
  squat: {
    name: 'Squat không tạ', group: 'Thân dưới', muscles: 'Đùi trước, mông', equipment: 'Không dụng cụ',
    motion: 'squat', reps: 12, icon: 'Footprints',
    cues: [
      'Đứng rộng bằng vai, mũi chân hơi hướng ra ngoài.',
      'Hạ hông, hướng đầu gối theo hướng mũi chân.',
      'Đẩy qua cả bàn chân để đứng dậy.',
    ],
  },
  deadlift: {
    name: 'Romanian deadlift', group: 'Thân dưới', muscles: 'Đùi sau, mông', equipment: 'Tạ đơn',
    motion: 'hinge', load: 'pair', reps: 10, icon: 'Dumbbell',
    cues: [
      'Cầm tạ trước đùi và hơi chùng gối.',
      'Đẩy hông ra sau, giữ tạ sát chân khi hạ xuống.',
      'Dừng khi đùi sau căng, rồi đẩy hông về trước để đứng thẳng.',
    ],
  },
  hinge: {
    name: 'Gập hông', group: 'Thân dưới', muscles: 'Đùi sau, mông', equipment: 'Không dụng cụ',
    motion: 'hinge', reps: 12, icon: 'Footprints',
    cues: [
      'Đứng rộng bằng hông, đầu gối hơi chùng.',
      'Đẩy hông ra sau và giữ lưng ở tư thế trung tính.',
      'Siết mông để đưa hông về vị trí đứng.',
    ],
  },
  lunge: {
    name: 'Chùng chân lùi', group: 'Thân dưới', muscles: 'Mông, đùi trước', equipment: 'Không dụng cụ',
    motion: 'lunge', reps: 10, perSide: true, icon: 'Footprints',
    cues: [
      'Bước một chân về sau, giữ hai chân cách nhau ngang hông.',
      'Hạ gối sau về phía sàn và giữ gót chân trước chạm sàn.',
      'Ấn chân trước xuống sàn để quay về. Đổi bên sau một lượt.',
    ],
  },
  bridge: {
    name: 'Nâng hông', group: 'Thân dưới', muscles: 'Mông, đùi sau', equipment: 'Không dụng cụ',
    motion: 'bridge', reps: 12, icon: 'Activity',
    cues: [
      'Nằm ngửa, co gối, hai bàn chân đặt trên sàn.',
      'Siết mông để nâng hông đến khi vai, hông và gối thẳng hàng.',
      'Hạ hông chậm về sàn.',
    ],
  },
  pushup: {
    name: 'Chống đẩy gối', group: 'Thân trên', muscles: 'Ngực, tay sau', equipment: 'Không dụng cụ',
    motion: 'pushup', reps: 8, icon: 'Activity',
    cues: [
      'Chống tay hơi rộng hơn vai, đặt gối lên sàn.',
      'Giữ vai, hông và gối thành một đường khi hạ ngực.',
      'Đẩy sàn ra xa để đưa tay về vị trí duỗi.',
    ],
  },
  row: {
    name: 'Kéo tạ gập người', group: 'Thân trên', muscles: 'Lưng giữa, tay trước', equipment: 'Tạ đơn',
    motion: 'row', load: 'pair', reps: 10, icon: 'Dumbbell',
    cues: [
      'Gập từ hông, hơi chùng gối và để tạ dưới vai.',
      'Kéo khuỷu tay về phía hông, giữ thân người ổn định.',
      'Hạ tạ có kiểm soát đến khi tay duỗi.',
    ],
  },
  press: {
    name: 'Đẩy tạ qua đầu', group: 'Thân trên', muscles: 'Vai, tay sau', equipment: 'Tạ đơn',
    motion: 'press', load: 'pair', reps: 10, icon: 'Dumbbell',
    cues: [
      'Nâng tạ ngang vai, siết bụng và giữ lưng ổn định.',
      'Đẩy tạ lên trên đến khi cánh tay gần duỗi thẳng.',
      'Hạ tạ chậm về ngang vai.',
    ],
  },
  deadbug: {
    name: 'Dead bug', group: 'Cơ lõi', muscles: 'Bụng, cơ lõi', equipment: 'Không dụng cụ',
    motion: 'deadbug', reps: 8, perSide: true, icon: 'Focus',
    cues: [
      'Nằm ngửa, đưa tay lên và co hông, gối khoảng 90 độ.',
      'Duỗi chậm một chân và cánh tay phía đối diện.',
      'Giữ lưng dưới sát sàn, trở về giữa rồi đổi bên.',
    ],
  },
  plank: {
    name: 'Plank cẳng tay', group: 'Cơ lõi', muscles: 'Bụng, vai', equipment: 'Không dụng cụ',
    motion: 'plank', seconds: 25, icon: 'Focus',
    cues: [
      'Tựa lên cẳng tay, đặt khuỷu tay ngay dưới vai.',
      'Duỗi chân và giữ vai, hông, gót chân trên một đường.',
      'Giữ bụng chắc và tiếp tục thở đều.',
    ],
  },
};

export const defaults = {
  goal: 'muscle', level: 'beginner', equipment: 'dumbbells', days: 3, minutes: 30,
};

export const goalLabels = {
  muscle: 'Tăng cơ', strength: 'Tăng sức mạnh', endurance: 'Tăng sức bền',
};

const templates = {
  dumbbells: [
    ['Thân dưới', ['goblet', 'deadlift', 'lunge', 'bridge', 'plank']],
    ['Thân trên', ['row', 'press', 'pushup', 'deadbug', 'plank']],
    ['Toàn thân', ['goblet', 'press', 'row', 'deadbug', 'bridge']],
    ['Thân dưới & cơ lõi', ['deadlift', 'lunge', 'bridge', 'plank', 'deadbug']],
    ['Thân trên & cơ lõi', ['press', 'row', 'pushup', 'plank', 'deadbug']],
  ],
  bodyweight: [
    ['Thân dưới', ['squat', 'hinge', 'lunge', 'bridge', 'plank']],
    ['Thân trên & cơ lõi', ['pushup', 'deadbug', 'plank', 'hinge', 'bridge']],
    ['Toàn thân', ['squat', 'pushup', 'lunge', 'deadbug', 'bridge']],
    ['Thân dưới & cơ lõi', ['hinge', 'lunge', 'bridge', 'plank', 'deadbug']],
    ['Toàn thân', ['pushup', 'squat', 'bridge', 'deadbug', 'plank']],
  ],
};

const schedule = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 5], 5: [0, 1, 2, 4, 5] };

export function planFor(preferences) {
  const { goal, level, equipment, days, minutes } = preferences;
  const count = minutes === 15 ? 3 : minutes === 30 ? 4 : 5;
  const sets = minutes === 15 ? 2 : (minutes === 45 && level === 'experienced' ? 4 : 3);
  const rest = goal === 'strength' ? 75 : goal === 'endurance' ? 30 : 45;

  return templates[equipment].slice(0, days).map(([name, ids], index) => ({
    code: 'ABCDE'[index], name, minutes, rest, weekday: schedule[days][index],
    exercises: ids.slice(0, count).map((id) => {
      const { reps, seconds } = exercises[id];
      return {
        id, sets,
        reps: reps && Math.max(6, reps + (goal === 'strength' ? -4 : goal === 'endurance' ? 4 : 0) + (level === 'experienced' ? 2 : 0)),
        seconds: seconds && seconds + (goal === 'endurance' ? 10 : 0) + (level === 'experienced' ? 10 : 0),
      };
    }),
  }));
}

export function dateKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function dateFromKey(key) {
  return new Date(key + 'T12:00:00');
}

export function offsetDay(date, count) {
  const next = new Date(date);
  next.setDate(next.getDate() + count);
  return next;
}

export function weekFor(date) {
  const monday = offsetDay(date, -((date.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => offsetDay(monday, index));
}

export function streakFor(records, now) {
  const days = new Set(records.map((record) => record.date));
  let date = days.has(dateKey(now)) ? now : offsetDay(now, -1);
  let current = 0;
  while (days.has(dateKey(date))) {
    current++;
    date = offsetDay(date, -1);
  }

  let best = 0;
  let chain = 0;
  let last;
  for (const day of [...days].sort()) {
    chain = last && dateKey(offsetDay(dateFromKey(last), 1)) === day ? chain + 1 : 1;
    best = Math.max(best, chain);
    last = day;
  }
  return { current, best };
}

export function recommendedWorkout(plan, history, now) {
  const [monday] = weekFor(now);
  const key = dateKey(monday);
  const trained = new Set(history.filter((record) => record.date >= key && record.date <= dateKey(now)).map((record) => record.code));
  return plan.find((workout) => !trained.has(workout.code)) || plan[0];
}

export function findNextSet(workout, completed) {
  return workout.exercises.findIndex((item, index) => completed[index] < item.sets);
}
