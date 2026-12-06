export const difficulties = ["beginner", "intermediate", "advanced"] as const
export type Difficulty = (typeof difficulties)[number]

export interface Passage {
  id: string
  difficulty: Difficulty
  language: "en" | "bn"
  text: string
}

// Keep a consistent language within a test. English passages use plain ASCII
// punctuation so they can be typed with a standard keyboard or mobile layout.
const passages: Passage[] = [
  {
    id: "library",
    difficulty: "beginner",
    language: "en",
    text: "I went to the library early on Saturday. The front room was quiet, and the light near the window was warm. I found a book about birds and read the first chapter at a small table. One page showed a bird that builds its nest under a bridge. I wrote down the name so I could look for it on my next walk. Before I left, I put the book back on the shelf and thanked the person at the desk. On the way home, I took the longer path along the water. I saw two ducks and heard a bird in the trees. I could not see it, so I stood still for a minute and listened. Next week I will bring a friend and tell her what I learned.",
  },
  {
    id: "market",
    difficulty: "beginner",
    language: "en",
    text: "Our small market opens before the buses get busy. I take a cloth bag and a short list with me. The rice shop is on the left, and the fruit table is near the gate. Today I need rice, eggs, green beans, and a few ripe bananas. The seller lets me pick beans from a large bowl. I leave the soft ones behind and take the firm ones. Then I stop for a cup of tea at the corner. While it cools, I check my list and count the money still in my pocket. At home I wash the beans and put the eggs in a safe place. It takes less than an hour to shop, and I have what I need for lunch and dinner. I put the fruit in a bowl by the window and add the prices to my notebook. Before I make lunch, I give the cloth bag a quick wash and hang it near the door.",
  },
  {
    id: "school-garden",
    difficulty: "beginner",
    language: "en",
    text: "We planted a garden behind our school. First we pulled up the weeds and moved the small stones to the edge of the path. Then we made four rows in the soft ground. Our teacher showed us how to put two seeds in each hole and cover them with a little soil. We drew a map so we could remember which row held each kind of seed. For the first week, we checked the garden every morning. Nothing moved for days. On Friday we saw three small green leaves beside a wooden sign. We took a photo and went back to class. A month later, the plants were tall enough to hide the sign. Now we share the work and take turns bringing water from the tap.",
  },
  {
    id: "river-crossing",
    difficulty: "intermediate",
    language: "en",
    text: 'The ferry usually arrives at seven, but fog slowed the first crossing. From the far bank, we could hear the engine long before we saw the boat. A shopkeeper set out three benches and asked, "Does anyone need tea?" Two students sat down and used the delay to compare their notes. A cyclist carried his bike to the front of the line, then stepped aside to leave room for a woman with a basket. When the ferry finally reached the dock, each person waited for the passengers to get off. The deck was wet, so the crew pointed out a dry path beside the rail. Halfway across, the fog lifted enough to reveal a row of fishing boats and a school building with a bright green roof. We reached the other side fifteen minutes later than planned.',
  },
  {
    id: "class-project",
    difficulty: "intermediate",
    language: "en",
    text: "For a science project, three classmates compared the temperature of water in different containers. They chose a glass jar, a steel cup, and an insulated bottle. Each container held the same amount of water, and all readings were taken with one thermometer. The first reading was 45 degrees. Ten minutes later, the water in the bottle was still warm, while the cup had cooled more quickly than the jar. During their first trial, they noticed that one container was closer to a fan. They moved the containers to a quiet corner and repeated the experiment. In the final report, they explained both the result and the reason for starting over. Their teacher asked them to change just one condition in the next trial: leave all the containers open and see what happens.",
  },
  {
    id: "workshop",
    difficulty: "intermediate",
    language: "en",
    text: "Before the workshop, our team printed a schedule and checked that the room had enough chairs. We left the seats nearest the door free for people who needed more room. The first speaker explained how to make a simple budget. She gave everyone five minutes to list their regular expenses, then asked them to circle one they could change. During the break, one participant suggested adding a line for phone credit, which several people had forgotten. The second speaker showed how to keep a weekly record on paper or in a spreadsheet. When the session ended, we collected short written comments. Most people liked the examples, but a few said the numbers on the board were too small to read. We kept those notes for the next session and planned to print larger copies.",
  },
  {
    id: "train-notice",
    difficulty: "advanced",
    language: "en",
    text: 'The station notice listed two departures: 08:15 and 09:40. Underneath, someone had added a handwritten warning: "Platform 3 is closed for repairs." A visitor holding ticket B-17 asked whether the earlier service would still stop at the university. The clerk checked a separate timetable, found a small asterisk beside the route number, and explained that the stop was suspended on Fridays. The visitor could take a feeder bus for 25 taka, walk 1.4 kilometres, or wait for the next train. He chose the bus, but only after confirming its final stop. Meanwhile, an attendant replaced the faded notice with a clearer version. Each alternative now appeared on its own line; the walking route included a map, the bus stop was labelled, and the revised train times were printed in bold. By noon, the station had received four fewer requests for directions than on the previous Friday, though the staff planned to observe several more weeks before judging the change.',
  },
  {
    id: "data-notes",
    difficulty: "advanced",
    language: "en",
    text: 'A spreadsheet can make a simple question surprisingly difficult: which week had the highest attendance? Start by checking whether each row represents a visit, a person, or a session. A record labelled A-104 appeared twice in the sample file; the first entry was a registration, while the second was an actual visit. Treating both as attendance would inflate the result. Next, compare the dates against the reporting calendar. The week ending 12/07 may overlap a weekend event, so an unusual increase deserves a note rather than an automatic correction. Finally, write down the rule used for incomplete entries and apply it consistently. Our summary used two columns, "Visits" and "Unique people", because neither figure could answer every question. At the review meeting, we showed three sample records and asked others to repeat the calculation. Their totals matched, but their interpretation of the weekend change differed. Adding a short explanation beside the table made that uncertainty visible to everyone.',
  },
  {
    id: "repair-cafe",
    difficulty: "advanced",
    language: "en",
    text: 'At a community repair event, volunteers logged each item using three fields: a short description, the fault reported by its owner, and the action taken. Item #24 was a desk lamp that flickered whenever its cable moved. Rather than guessing at the cause, the volunteer unplugged it and recorded exactly what the owner had observed. The next item, #25, was a clock that ran 3.5 minutes slow after a day. Its owner asked, "Can we measure that again before replacing anything?" They set it beside a reference clock and agreed to compare the two after lunch. By 14:30, the group had examined 18 items, repaired 11, and set 7 aside for further assessment. The coordinator sent a summary that evening; it included the figures, two unresolved questions, and a list of tools to bring next month. Everyone agreed that precise notes mattered even when an item could not be repaired on the spot.',
  },
]

export const englishPassages = passages.filter(
  (passage) => passage.language === "en"
)

export function nextPassage(
  difficulty: Difficulty,
  currentId?: string
): Passage {
  const options = englishPassages.filter(
    (passage) => passage.difficulty === difficulty
  )
  const index = options.findIndex((passage) => passage.id === currentId)
  return options[(index + 1) % options.length]
}
