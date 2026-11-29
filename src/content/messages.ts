import type { Phase } from "@/lib/cycle/predict";
import type { MoodId } from "./moods";

/**
 * Hand-written comfort messages (01-features F6). Tagged by mood and, optionally,
 * cycle phase. Voice: a kind older sister — short, warm, never clinical.
 * Ids are stable: never renumber, only append.
 */
export type ComfortMessage = {
  id: string;
  moods: MoodId[] | "any";
  text: string;
  phases?: Phase[];
};

type Row = [id: string, moods: MoodId[] | "any", text: string, phases?: Phase[]];

const ROWS: Row[] = [
  // — in pain —
  ["p1", ["pain"], "Your body is working so hard right now. Let's be soft with it. A warm hot-water bag on your tummy might help a little.", ["menstrual"]],
  ["p2", ["pain"], "Cramps are real pain, not drama. You're allowed to slow down today.", ["menstrual"]],
  ["p3", ["pain"], "Curl up, sip something warm, and let everything else wait. You've done enough just by getting through this."],
  ["p4", ["pain"], "If it's stopping you from your day, that matters. Rest now, and it's always okay to ask a doctor about it."],
  ["p5", ["pain"], "Deep, slow breaths can loosen the knot a little. In through the nose… out through the mouth, like you're blowing on hot tea."],
  ["p6", ["pain"], "Gentle reminder: water, warmth, rest. In that order, as much as you can."],
  ["p7", ["pain"], "I'm sorry it hurts, love. This part always passes, even when it feels endless."],
  ["p8", ["pain"], "Lie on your side, knees up, a pillow between them. Let your shoulders drop. There."],
  ["p9", ["pain"], "You don't have to be productive while you're hurting. Healing is a full-time job today.", ["menstrual"]],
  ["p10", ["pain", "tired"], "Pain is exhausting. If you can, nap for twenty minutes. The world will still be here."],
  ["p11", ["pain"], "A little ginger tea, a cosy blanket, your favourite show. Doctor's orders (well, sister's orders)."],
  // — sad —
  ["s1", ["sad"], "It's okay to feel sad. You don't need a reason, and you don't need to fix it right now."],
  ["s2", ["sad"], "Some days are heavy. You're still you on those days — still loved, still enough."],
  ["s3", ["sad"], "Let the tears come if they want to. Crying is just your heart taking a deep breath."],
  ["s4", ["sad"], "Hormones can make the whole world look grey for a while. It's not forever, even if it feels true right now.", ["luteal", "menstrual"]],
  ["s5", ["sad"], "Put your hand on your heart. Feel it beating? It's been carrying you all this time. Be gentle with it."],
  ["s6", ["sad"], "You don't have to be okay today. You just have to be kind to yourself."],
  ["s7", ["sad"], "If today were a weather report: cloudy with a chance of a cosy blanket and a warm drink."],
  ["s8", ["sad"], "Sadness visits, but it doesn't get to stay. Make it some tea and wait it out together with me."],
  ["s9", ["sad", "lonely"], "Text someone who makes you laugh. Even a single heart emoji counts."],
  ["s10", ["sad"], "You've survived every hard day so far. That's a perfect record, love."],
  ["s11", ["sad"], "Small things count today: a shower, a glass of water, opening a window. Each one is a tiny win."],
  // — emotional —
  ["e1", ["emotional"], "Feeling everything at once is exhausting. You're not 'too much' — you're feeling a lot.", ["luteal", "menstrual"]],
  ["e2", ["emotional"], "Your feelings are allowed to be big. Let them move through you like waves; you're the ocean, not the wave."],
  ["e3", ["emotional"], "Crying at a sweet video counts as being a soft, beautiful human."],
  ["e4", ["emotional"], "Before your period, emotions can feel turned up to full volume. That's your body, not a flaw in you.", ["luteal"]],
  ["e5", ["emotional"], "Write down one thing you're feeling. Naming it makes it a little smaller."],
  ["e6", ["emotional"], "It's okay to step away from conversations today. Protect your peace."],
  ["e7", ["emotional"], "Wrap yourself in something soft. Your heart deserves comfort too."],
  ["e8", ["emotional", "sad"], "Even on emotional days, you are so easy to love."],
  ["e9", ["emotional"], "No big decisions today, okay? Just cosy ones: which blanket, which snack, which song."],
  // — anxious —
  ["a1", ["anxious"], "Let's slow it down. Find 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste."],
  ["a2", ["anxious"], "Your thoughts are racing, but you don't have to chase them. Let them run past like trains you're not getting on."],
  ["a3", ["anxious"], "Breathe in for 4, hold for 7, out for 8. Your body will follow your breath."],
  ["a4", ["anxious"], "You are safe right now, in this moment. Let's just stay in this moment for a bit."],
  ["a5", ["anxious"], "Anxiety is a very loud liar. The worst case is just one story out of many."],
  ["a6", ["anxious"], "Press your feet into the floor. Feel how steady the ground is under you."],
  ["a7", ["anxious"], "You don't need to solve everything tonight. Pick the smallest next step, or no step at all."],
  ["a8", ["anxious"], "Unclench your jaw. Drop your shoulders. Soften your tummy. There you go."],
  ["a9", ["anxious"], "Hormones can make worry feel sharper before a period. Be extra patient with your mind.", ["luteal"]],
  ["a10", ["anxious"], "Put on a song you know every word to. It's hard to panic and sing at the same time."],
  // — irritable —
  ["i1", ["irritable"], "Everything is annoying today? That's valid. Take five minutes that are only for you."],
  ["i2", ["irritable"], "You're not mean, you're overstimulated. Headphones, quiet, a snack. Then decide how you feel."],
  ["i3", ["irritable"], "It's okay to say 'I need some space' and take it."],
  ["i4", ["irritable"], "Irritation is often tiredness or hunger in disguise. When did you last eat something nice?"],
  ["i5", ["irritable"], "Before your period, patience can run low. You're not a bad person; you're a person with hormones.", ["luteal"]],
  ["i6", ["irritable"], "Let it out safely: scribble hard on paper, punch a pillow, or walk fast around the block."],
  ["i7", ["irritable"], "You don't owe anyone a cheerful face today."],
  ["i8", ["irritable"], "Cold water on your wrists and face. A tiny reset button."],
  ["i9", ["irritable", "tired"], "Grumpy is just the body asking for rest in a louder voice."],
  // — tired —
  ["t1", ["tired"], "Permission granted: rest. You don't have to earn it."],
  ["t2", ["tired"], "Your energy is low, and that's okay. Today's to-do list can have just one thing on it."],
  ["t3", ["tired"], "An early night is a gift to tomorrow-you. She'll be grateful."],
  ["t4", ["tired"], "During your period your body is using so much energy. Tired is expected, not lazy.", ["menstrual"]],
  ["t5", ["tired"], "Iron-rich snacks can help a little: dates, jaggery, spinach, chana. And lots of water.", ["menstrual"]],
  ["t6", ["tired"], "Doing the bare minimum today still counts as doing it."],
  ["t7", ["tired"], "Close your eyes for one minute. Just one. Notice your breathing. Okay, you can open them."],
  ["t8", ["tired"], "Phone down, lights low, blanket up. Sleep is the best self-care there is."],
  ["t9", ["tired"], "Rest is productive. Your body is repairing and recharging right now."],
  ["t10", ["tired"], "You don't need to keep up with anyone today. Go at your own soft pace."],
  // — lonely —
  ["l1", ["lonely"], "Feeling lonely doesn't mean you're alone. So many people love you, even when they're far away."],
  ["l2", ["lonely"], "Send a voice note to someone you miss. Hearing a voice helps more than texts."],
  ["l3", ["lonely"], "I'm right here with you. Tell me how your day was?"],
  ["l4", ["lonely"], "Make yourself the kind of tea someone who loves you would make you."],
  ["l5", ["lonely"], "Missing home is a sign of how much love you come from."],
  ["l6", ["lonely"], "Go somewhere with people around — a café, a park. Being near others can soften loneliness."],
  ["l7", ["lonely"], "Your family is one call away, and they would love to hear from you. Truly."],
  ["l8", ["lonely"], "Loneliness is a feeling, not a fact about you. You are someone people want around."],
  // — happy —
  ["h1", ["happy"], "Look at you glowing! Hold onto this feeling — let's save it for a rainy day."],
  ["h2", ["happy"], "Happy days deserve to be noticed. What made today good?"],
  ["h3", ["happy"], "Your smile is contagious, even through a screen. 🌸"],
  ["h4", ["happy"], "Energy often rises after your period. Enjoy it — maybe try something new today!", ["follicular", "ovulatory"]],
  ["h5", ["happy"], "Today is proof that good days come back. Remember that on the hard ones."],
  ["h6", ["happy"], "Share the joy: tell someone one nice thing about them today."],
  ["h7", ["happy"], "Dance to one song. Nobody's watching (except me, and I'm cheering)."],
  ["h8", ["happy"], "You deserve every bit of this happiness."],
  // — calm —
  ["c1", ["calm"], "Calm feels so nice, doesn't it? Breathe it in and let it fill you up."],
  ["c2", ["calm"], "A peaceful day is a quiet kind of happiness. Savour it."],
  ["c3", ["calm"], "This calm is something you can come back to. Remember how it feels in your body."],
  ["c4", ["calm"], "Maybe today is a good day to do something slow and lovely — read, doodle, water a plant."],
  ["c5", ["calm"], "Still waters, soft heart. You're doing beautifully."],
  ["c6", ["calm"], "Enjoy this gentle moment. You've earned it."],
  ["c7", ["calm"], "Write down what's helping you feel calm today. Future-you might need the recipe."],
  ["c8", ["calm"], "Calm days are perfect for a little stretch and a big glass of water."],
  // — loved —
  ["v1", ["loved"], "You are so, so loved. Let that sink all the way in."],
  ["v2", ["loved"], "Feeling loved looks good on you. Save this moment in your jar?"],
  ["v3", ["loved"], "The love you feel is a reflection of the love you give."],
  ["v4", ["loved"], "Tell the people who make you feel loved. It'll make their day too."],
  ["v5", ["loved"], "Remember this feeling on harder days: you are cherished."],
  ["v6", ["loved"], "Love isn't just from others — give some to yourself today too."],
  ["v7", ["loved"], "Somewhere right now, someone is smiling because they thought of you."],
  ["v8", ["loved"], "Your heart is a warm and lovely place. Of course people love you."],
  // — any / general —
  ["g1", "any", "Whatever today brings, you don't have to face it alone. I'm right here."],
  ["g2", "any", "Have you had a glass of water lately? Your body says thank you in advance."],
  ["g3", "any", "You're doing better than you think you are."],
  ["g4", "any", "Small reminder: you are allowed to take up space, to rest, and to ask for help."],
  ["g5", "any", "Be as kind to yourself as you would be to your best friend."],
  ["g6", "any", "Every cycle, your body does something amazing. You're allowed to be amazed by yourself."],
  ["g7", "any", "One slow breath, right now, just for you."],
  ["g8", "any", "Soft heart, strong spirit. That's you."],
  ["g9", "any", "It's a good day to eat something warm and wear something comfy."],
  ["g10", "any", "However you're feeling right now is okay. Feelings are visitors, not forever."],
  ["g11", "any", "You matter, on productive days and on blanket days alike."],
  ["g12", "any", "Mochi says: you're the best human Mochi knows. 🐰"],
  ["g13", "any", "Rest when you need to, rise when you're ready."],
  ["g14", "any", "Go easy on yourself today. You're growing, and growing is hard work."],
  ["g15", "any", "Your body isn't a problem to fix. It's a home to take care of."],
  ["g16", "any", "Stretch your arms up high, then let them fall. Shake out your hands. Hello, body."],
  ["g17", "any", "Before your period, a little extra sleep and salt-free snacks can be lovely.", ["luteal"]],
  ["g18", "any", "Fresh start energy! Your body is rebuilding — a great time for walks and sunshine.", ["follicular"]],
  ["g19", "any", "Rest, warmth and kindness — that's the whole plan for your period days.", ["menstrual"]],
  ["g20", "any", "Mid-cycle often brings a little extra sparkle. Notice where you shine today.", ["ovulatory"]],
];

export const MESSAGES: ComfortMessage[] = ROWS.map(([id, moods, text, phases]) => ({
  id,
  moods,
  text,
  phases,
}));

export const MESSAGE_BY_ID = new Map(MESSAGES.map((m) => [m.id, m]));
