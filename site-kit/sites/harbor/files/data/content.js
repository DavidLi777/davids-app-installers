/* Harbor content: helplines, screeners, programs, feed, library, skills, prompts, care guide. */
window.HELPLINES = [
 {r:"United States",items:[["988 Suicide & Crisis Lifeline","Call or text 988 · chat at 988lifeline.org","https://988lifeline.org"],["Veterans Crisis Line","Call 988 then press 1, or text 838255","https://www.veteranscrisisline.net"],["Crisis Text Line","Text HOME to 741741 (HOLA for Spanish)","https://www.crisistextline.org"],["The Trevor Project (LGBTQ+ youth)","Call 1-866-488-7386 or text START to 678-678","https://www.thetrevorproject.org"],["SAMHSA National Helpline (substance use)","1-800-662-4357, free and confidential, 24/7","https://www.samhsa.gov/find-help/helplines/national-helpline"],["NAMI HelpLine (information, not crisis)","1-800-950-6264 or text 'helpline' to 62640","https://www.nami.org/support-education/nami-helpline/"],["Emergency","911",""]]},
 {r:"Canada",items:[["9-8-8 Suicide Crisis Helpline","Call or text 988, English and French","https://988.ca"],["Kids Help Phone","1-800-668-6868 or text CONNECT to 686868","https://kidshelpphone.ca"],["Emergency","911",""]]},
 {r:"United Kingdom & Ireland",items:[["Samaritans","116 123, free, 24/7","https://www.samaritans.org"],["Shout","Text SHOUT to 85258 (UK)","https://giveusashout.org"],["NHS 111","Call 111 and choose the mental health option (England)","https://111.nhs.uk"],["Pieta (Ireland)","1800 247 247 or text HELP to 51444","https://www.pieta.ie"],["Emergency","999 or 112",""]]},
 {r:"Australia & New Zealand",items:[["Lifeline Australia","13 11 14 · text 0477 13 11 14","https://www.lifeline.org.au"],["Beyond Blue","1300 22 4636","https://www.beyondblue.org.au"],["Need to Talk? (NZ)","Call or text 1737","https://1737.org.nz"],["Emergency","000 (AU) · 111 (NZ)",""]]},
 {r:"Anywhere else",items:[["Find A Helpline","Free, verified helplines in 130+ countries","https://findahelpline.com"],["Emergency","Your local emergency number",""]]}
];

/* Validated, freely available screening questionnaires. Not diagnoses. */
window.SCREENERS = [
 {id:"phq9",n:"PHQ-9",t:"Depression",d:"Nine questions about the last two weeks. Widely used in primary care.",
  q:"Over the last 2 weeks, how often have you been bothered by:",
  opts:["Not at all","Several days","More than half the days","Nearly every day"],
  items:["Little interest or pleasure in doing things","Feeling down, depressed, or hopeless","Trouble falling or staying asleep, or sleeping too much","Feeling tired or having little energy","Poor appetite or overeating","Feeling bad about yourself — or that you are a failure or have let yourself or your family down","Trouble concentrating on things, such as reading the newspaper or watching television","Moving or speaking so slowly that other people could have noticed — or the opposite, being so fidgety or restless that you have been moving around a lot more than usual","Thoughts that you would be better off dead, or of hurting yourself in some way"],
  max:27,bands:[[4,"Minimal"],[9,"Mild"],[14,"Moderate"],[19,"Moderately severe"],[27,"Severe"]],crisisItem:8,link:"major-depression"},
 {id:"gad7",n:"GAD-7",t:"Anxiety",d:"Seven questions about worry and tension over the last two weeks.",
  q:"Over the last 2 weeks, how often have you been bothered by:",
  opts:["Not at all","Several days","More than half the days","Nearly every day"],
  items:["Feeling nervous, anxious, or on edge","Not being able to stop or control worrying","Worrying too much about different things","Trouble relaxing","Being so restless that it is hard to sit still","Becoming easily annoyed or irritable","Feeling afraid, as if something awful might happen"],
  max:21,bands:[[4,"Minimal"],[9,"Mild"],[14,"Moderate"],[21,"Severe"]],link:"gad"},
 {id:"who5",n:"WHO-5",t:"Wellbeing",d:"Five positive questions from the World Health Organization. Higher is better.",
  q:"Over the last 2 weeks:",
  opts:["At no time","Some of the time","Less than half of the time","More than half of the time","Most of the time","All of the time"],
  items:["I have felt cheerful and in good spirits","I have felt calm and relaxed","I have felt active and vigorous","I woke up feeling fresh and rested","My daily life has been filled with things that interest me"],
  max:25,scale:4,reverse:true,bands:[[28,"Low wellbeing — consider a depression check"],[50,"Below average wellbeing"],[100,"Good wellbeing"]]},
 {id:"pcptsd5",n:"PC-PTSD-5",t:"Trauma",d:"Five yes/no questions for people who have been through a frightening, horrible or traumatic event.",
  q:"Thinking of a traumatic event, in the past month have you:",
  opts:["No","Yes"],
  items:["Had nightmares about it or thought about it when you did not want to","Tried hard not to think about it or gone out of your way to avoid situations that reminded you of it","Been constantly on guard, watchful, or easily startled","Felt numb or detached from people, activities, or your surroundings","Felt guilty or unable to stop blaming yourself or others for the event or problems it caused"],
  max:5,bands:[[2,"Below screening threshold"],[5,"Positive screen — a trauma assessment is recommended"]],link:"ptsd"},
 {id:"auditc",n:"AUDIT-C",t:"Alcohol",d:"Three questions from the WHO's alcohol screening test.",
  q:"About your drinking:",
  multi:[["How often do you have a drink containing alcohol?",["Never","Monthly or less","2–4 times a month","2–3 times a week","4 or more times a week"]],["How many standard drinks do you have on a typical day when drinking?",["1 or 2","3 or 4","5 or 6","7 to 9","10 or more"]],["How often do you have six or more drinks on one occasion?",["Never","Less than monthly","Monthly","Weekly","Daily or almost daily"]]],
  max:12,bands:[[2,"Lower risk"],[3,"Possible risk (positive for women)"],[12,"Positive screen — risky drinking likely"]],link:"alcohol-use"},
 {id:"asrs",n:"ASRS-6",t:"Adult ADHD",d:"The six-question WHO Adult ADHD Self-Report Scale screener.",
  q:"Over the past 6 months:",
  opts:["Never","Rarely","Sometimes","Often","Very often"],
  items:["How often do you have trouble wrapping up the final details of a project, once the challenging parts have been done?","How often do you have difficulty getting things in order when you have to do a task that requires organization?","How often do you have problems remembering appointments or obligations?","When you have a task that requires a lot of thought, how often do you avoid or delay getting started?","How often do you fidget or squirm with your hands or feet when you have to sit down for a long time?","How often do you feel overly active and compelled to do things, like you were driven by a motor?"],
  max:6,asrs:true,bands:[[3,"Fewer than 4 key answers — not consistent with ADHD"],[6,"4 or more key answers — consistent with adult ADHD; consider an assessment"]],link:"adhd"}
];

/* Coaching programs. Each day: [title, learn, do, tool] */
window.PROGRAMS = [
 {id:"calm",n:"Calm mind",t:"Anxiety foundations",len:7,d:"Understand anxiety and build a daily toolkit drawn from CBT and applied relaxation.",days:[
  ["How anxiety works","Anxiety is your alarm system. It's useful, but it can go off when there's no fire. Avoidance quiets it short-term and strengthens it long-term.","Write down three situations you avoid because of anxiety.","journal"],
  ["The breath brake","Long, slow exhales activate the parasympathetic nervous system — your body's brake pedal.","Do five minutes of 4-6 breathing, twice today.","breathe"],
  ["Catching thoughts","Anxious thoughts often predict catastrophe or overestimate danger. Noticing them is the first step.","Complete one thought record on a worry.","thoughts"],
  ["Worry time","Postponing worry to a set 15-minute slot teaches your brain that worries can wait.","Schedule tonight's worry time and postpone worries until then.","worry"],
  ["Facing fears","Gradual exposure — approaching what you fear in small steps — is the most powerful anxiety treatment.","Build a five-step fear ladder and try step one.","exposure"],
  ["Tolerating uncertainty","Trying to eliminate all uncertainty fuels worry. Practicing small uncertainties builds flexibility.","Do one thing today without checking or seeking reassurance.","journal"],
  ["Your plan","Recovery is practice, not perfection. Write your personal anxiety plan.","Choose three tools you'll keep using and write when you'll use them.","journal"]]},
 {id:"lift",n:"Mood lift",t:"Behavioral activation for low mood",len:7,d:"Re-engage with life one small action at a time — one of the best-studied treatments for depression.",days:[
  ["The depression cycle","Low mood drains energy, so we do less, which deepens low mood. Behavioral activation breaks the cycle by acting before motivation arrives.","Notice and log what you did today and your mood afterward.","mood"],
  ["Pleasure and mastery","Activities that give enjoyment (pleasure) or a sense of achievement (mastery) are the building blocks.","List ten small activities across both kinds.","activation"],
  ["Start tiny","Shrink tasks until they're almost too easy. A two-minute version counts.","Schedule two tiny activities for tomorrow.","activation"],
  ["Values compass","Activities connected to what matters to you feel more meaningful.","Name your top three values and one action for each.","values"],
  ["Connection","Social contact is a powerful mood protector, even brief contact.","Send one message to someone you care about.","journal"],
  ["Rumination","Going over problems repeatedly feels like problem-solving but deepens mood. Shift from 'why' to 'what can I do next?'","When you notice rumination, take a five-minute walk or do a task.","journal"],
  ["Keep going","Progress is often uneven. Review what helped this week.","Plan next week's activities.","activation"]]},
 {id:"sleep",n:"Sleep reset",t:"CBT-I inspired",len:7,d:"Principles from cognitive behavioral therapy for insomnia, the first-line treatment recommended over sleeping pills.",days:[
  ["Sleep diary","Tracking sleep shows the true pattern behind poor nights.","Fill in your sleep diary each morning this week.","sleep"],
  ["Anchor your wake time","A consistent wake time — even on weekends — is the strongest signal to your body clock.","Choose a fixed wake time and set an alarm.","sleep"],
  ["Bed is for sleep","If you lie awake, your brain learns bed = wakefulness. Get up if awake for about 20 minutes and return when sleepy.","Practice stimulus control tonight.","sleep"],
  ["Wind down","A 30–60 minute buffer before bed lets your mind settle.","Plan a screen-light, calming routine.","journal"],
  ["Quiet the mind","Writing a to-do list or worries before bed can reduce racing thoughts.","Do a five-minute brain dump before bed.","journal"],
  ["Light and caffeine","Morning light strengthens rhythms; caffeine can last many hours.","Get outside within an hour of waking; stop caffeine by early afternoon.","sleep"],
  ["Sleep beliefs","Worrying about sleep worsens it. One bad night is manageable.","Write a balanced thought about sleep.","thoughts"]]},
 {id:"stress",n:"Stress and burnout recovery",t:"Recover and rebalance",len:7,d:"Identify stress sources, restore energy and build boundaries.",days:[
  ["Stress audit","List the demands and the resources you have. Burnout happens when demands outweigh resources for too long.","Write your top five stressors and rate your control over each.","journal"],
  ["Completing the stress cycle","Physical activity, slow breathing, laughter, crying, and affection help the body finish its stress response.","Do 20 minutes of movement.","breathe"],
  ["Boundaries","A boundary is a decision about what you'll do, not a rule for others.","Write one boundary and how you'll communicate it.","journal"],
  ["Rest types","Rest can be physical, mental, social, sensory or creative.","Schedule one kind of rest you've been missing.","journal"],
  ["Problem-solving","Break problems into steps: define, brainstorm, choose, try, review.","Use the problem solver on one stressor.","problem"],
  ["Values at work","Values conflict is a key burnout driver.","Identify a value you can express more at work.","values"],
  ["Sustainable plan","Create a weekly plan with recovery built in.","Set two goals for the next month.","goals"]]},
 {id:"kind",n:"Self-compassion",t:"From self-critic to inner ally",len:7,d:"Practices from compassion-focused therapy and mindful self-compassion research.",days:[
  ["Meet your critic","Self-criticism is often a misguided attempt to protect us.","Write down what your inner critic says most often.","journal"],
  ["Common humanity","Struggle is part of being human — you're not alone.","Write about a struggle others likely share.","journal"],
  ["Self-compassion break","Acknowledge pain, remember it's shared, offer yourself kindness.","Do the self-compassion break during a hard moment.","breathe"],
  ["A friend's voice","How would you talk to a close friend in your situation?","Write a letter to yourself from a compassionate friend.","journal"],
  ["Soothing touch","Hand on heart can calm the nervous system.","Try soothing touch with three slow breaths.","breathe"],
  ["Mistakes and growth","Self-compassion increases motivation to improve.","Reframe a recent mistake as learning.","thoughts"],
  ["Daily practice","Self-compassion is a skill that grows with use.","Choose a daily kindness ritual.","journal"]]},
 {id:"social",n:"Social confidence",t:"For social anxiety",len:7,d:"CBT strategies for social anxiety: attention shifting, dropping safety behaviors and exposure.",days:[
  ["The social anxiety loop","Self-focus, safety behaviors and post-event replay maintain social anxiety.","Notice your safety behaviors today.","journal"],
  ["Shift attention","Focusing outward on the conversation reduces self-consciousness.","In one conversation, focus on the other person's words.","journal"],
  ["Drop a safety behavior","Safety behaviors prevent learning that you can cope.","Drop one safety behavior today.","exposure"],
  ["Mind-reading","You can't know what others think.","Challenge one mind-reading thought.","thoughts"],
  ["Small exposures","Start with easier social tasks.","Make small talk with a cashier or colleague.","exposure"],
  ["Stop the post-mortem","Replaying conversations increases anxiety.","Interrupt replay with a grounding exercise.","grounding"],
  ["Keep climbing","Plan your next exposures.","Schedule three exposures for next week.","exposure"]]},
 {id:"mindful",n:"Mindfulness foundations",t:"Present-moment awareness",len:7,d:"Build attention and acceptance with short daily practices.",days:[
  ["What mindfulness is","Paying attention, on purpose, in the present moment, without judgment.","Five-minute breath awareness.","meditate"],
  ["Body scan","Noticing sensations without changing them.","Ten-minute body scan.","meditate"],
  ["Mindful moments","Bring attention to everyday activities.","Eat one meal or drink one cup of tea mindfully.","journal"],
  ["Noting thoughts","Label thoughts as 'thinking' and return to the breath.","Ten minutes of noting practice.","meditate"],
  ["RAIN","Recognize, Allow, Investigate, Nurture difficult feelings.","Apply RAIN to a difficult emotion.","journal"],
  ["Walking meditation","Feel each step.","Ten-minute mindful walk.","journal"],
  ["Keep practicing","Consistency beats length.","Set a daily meditation time.","meditate"]]},
 {id:"regulate",n:"Emotion regulation",t:"DBT skills",len:7,d:"Practical skills from dialectical behavior therapy for intense emotions.",days:[
  ["Emotions have jobs","Emotions carry information and urge action.","Name three emotions you felt today.","mood"],
  ["TIPP","Temperature, Intense exercise, Paced breathing, Paired muscle relaxation for fast relief.","Practice paced breathing.","breathe"],
  ["STOP","Stop, Take a step back, Observe, Proceed mindfully.","Use STOP once today.","skills"],
  ["Check the facts","Does the emotion fit the facts?","Check the facts on one emotion.","thoughts"],
  ["Opposite action","Act opposite to unhelpful urges.","Try opposite action once.","skills"],
  ["PLEASE","Treat Physical illness, balance Eating, avoid mood-Altering substances, balance Sleep, get Exercise.","Pick one PLEASE area to improve.","skills"],
  ["Wise mind","Balance emotion mind and reasonable mind.","Write a wise-mind decision.","journal"]]},
 {id:"grief",n:"Grief and loss",t:"Gentle support",len:5,d:"Support for living with loss — at your own pace.",days:[
  ["Grief is love","Grief reflects connection. There's no right way to grieve.","Write about the person or thing you've lost.","journal"],
  ["Oscillation","Healthy grieving moves between facing loss and restoring life.","Plan one restoring activity.","journal"],
  ["Continuing bonds","Connections can continue in new forms.","Create a small ritual of remembrance.","journal"],
  ["Support","Grief shared is lighter.","Reach out to one person.","journal"],
  ["Meaning","Over time, many people find meaning alongside loss.","Write what you'd like to carry forward.","journal"]]},
 {id:"panic",n:"Panic-free",t:"Panic disorder skills",len:5,d:"Understand panic and stop the fear-of-fear cycle using interoceptive exposure principles.",days:[
  ["The panic cycle","Panic is a false alarm amplified by fear of the sensations.","Write your panic cycle: trigger, sensation, thought, behavior.","journal"],
  ["Breathing retraining","Slow breathing reduces overbreathing symptoms.","Practice 4-6 breathing twice.","breathe"],
  ["Sensations are safe","Deliberately creating harmless sensations teaches your brain they're safe.","With a doctor's okay, try 30 seconds of spinning or jogging on the spot.","exposure"],
  ["Riding the wave","Panic peaks and passes when you don't fight it.","Practice urge-surfing with grounding.","grounding"],
  ["Return to life","Gradually re-enter avoided situations.","Plan one avoided situation to revisit.","exposure"]]}
];

/* Daily feed pool — [kind, title, body, topic, tool?] */
window.FEED = [
 ["Practice","The physiological sigh","Two short inhales through the nose, then one long exhale through the mouth. Repeat two or three times. Research suggests it's one of the fastest ways to reduce stress in real time.","stress","breathe"],
 ["Fact","Exercise works","Regular physical activity has a meaningful effect on depression symptoms — comparable to other first-line treatments in many studies. Walking counts.","mood",""],
 ["Myth-buster","You can't 'just snap out of' depression","Depression changes sleep, energy, thinking and the brain's reward systems. Treatment works; willpower alone isn't the answer.","mood",""],
 ["Tip","Name it to tame it","Putting feelings into words ('I feel anxious and disappointed') can reduce their intensity. Try naming two feelings right now.","emotions","mood"],
 ["Skill","5-4-3-2-1 grounding","Notice five things you see, four you can touch, three you hear, two you smell, one you taste. It pulls attention into the present.","anxiety","grounding"],
 ["Reflection","What gave you energy this week?","Think of one moment that left you a bit lighter. How could you have one more of those this week?","mood","journal"],
 ["Fact","Sleep and mood are linked","Poor sleep increases the risk of depression and anxiety, and treating insomnia with CBT-I can improve mood too.","sleep","sleep"],
 ["Tip","Anchor your wake time","Getting up at the same time every day, even weekends, is the single strongest habit for better sleep.","sleep",""],
 ["Practice","Box breathing","Breathe in for 4, hold for 4, out for 4, hold for 4. Repeat for two minutes.","anxiety","breathe"],
 ["Myth-buster","Asking about suicide doesn't plant the idea","Research shows asking directly and caringly can reduce distress and open a path to help.","crisis",""],
 ["Skill","Opposite action","When an emotion doesn't fit the facts, act opposite to its urge: approach when fear says avoid, engage when sadness says withdraw.","emotions","skills"],
 ["Tip","Worry postponement","Write worries down and save them for a 15-minute 'worry time' later. Many will feel smaller by then.","anxiety","worry"],
 ["Fact","Most anxiety disorders are very treatable","CBT and exposure-based treatments help most people with anxiety disorders significantly.","anxiety",""],
 ["Reflection","Three good things","Before bed, write three things that went well and why. This simple practice has been linked to improved wellbeing.","gratitude","journal"],
 ["Practice","Self-compassion break","Say to yourself: 'This is a moment of suffering. Suffering is part of life. May I be kind to myself.'","self-compassion","breathe"],
 ["Tip","The two-minute rule","If a task feels impossible, do just two minutes of it. Starting is the hardest part.","motivation","activation"],
 ["Fact","Loneliness affects health","Chronic loneliness is associated with higher risks of depression, heart disease and earlier death. Small contacts matter.","connection",""],
 ["Skill","Check the facts","Ask: What happened? What am I assuming? Is there another explanation? Does my emotion fit the facts?","emotions","thoughts"],
 ["Myth-buster","Therapy isn't just for crises","Therapy can help with stress, relationships, growth and prevention — not only severe problems.","therapy","care"],
 ["Tip","Morning light","Get outside within an hour of waking for 10–20 minutes. Daylight helps set your body clock and can lift mood.","sleep",""],
 ["Practice","Progressive muscle relaxation","Tense each muscle group for five seconds, then release for ten. Notice the difference between tension and relaxation.","stress","pmr"],
 ["Fact","Recovery isn't linear","Good days and bad days are both part of recovery. A setback doesn't erase progress.","recovery",""],
 ["Reflection","What would you tell a friend?","Think of something you're hard on yourself about. What would you say to a friend in the same situation?","self-compassion","journal"],
 ["Tip","Limit doomscrolling","Set a timer for news and social media. Notice how you feel before and after.","stress",""],
 ["Skill","TIPP for intense emotions","Cold water on your face, a burst of intense exercise, paced breathing, and paired muscle relaxation can rapidly lower distress.","emotions","skills"],
 ["Fact","Alcohol and anxiety","Alcohol may relax you briefly but often worsens anxiety and sleep the next day ('hangxiety').","substances",""],
 ["Practice","Body scan","Spend five minutes moving your attention slowly from your toes to your head, simply noticing.","mindfulness","meditate"],
 ["Myth-buster","Medication isn't a sign of weakness","Medication can be an important part of treatment, just as for any other health condition.","therapy",""],
 ["Tip","Values over goals","Goals end; values are directions. Ask: what kind of person do I want to be today?","meaning","values"],
 ["Reflection","Your support map","Who are three people you could reach out to when struggling? Write their names in your safety plan.","connection","safety"],
 ["Fact","Gratitude and wellbeing","Regular gratitude practice is associated with small but reliable improvements in wellbeing.","gratitude","journal"],
 ["Skill","STOP skill","Stop. Take a step back. Observe what's happening inside and around you. Proceed mindfully.","emotions","skills"],
 ["Tip","Movement snacks","Short bursts of movement — stairs, stretching, a quick walk — help mood and focus.","body",""],
 ["Practice","Leaves on a stream","Imagine placing each thought on a leaf and watching it float away. This ACT exercise builds distance from thoughts.","mindfulness","meditate"],
 ["Fact","Intrusive thoughts are normal","Nearly everyone has unwanted intrusive thoughts. In OCD they get stuck because of the meaning attached to them.","ocd",""],
 ["Myth-buster","Panic attacks aren't dangerous","Panic attacks are frightening but not harmful in healthy people. Check new chest pain with a doctor.","anxiety",""],
 ["Tip","Plan pleasant events","Schedule one enjoyable thing each day, however small.","mood","activation"],
 ["Reflection","What's in your control?","Divide a worry into what you can control and what you can't. Act on the first; practice acceptance with the second.","stress","journal"],
 ["Skill","DEAR MAN","Describe, Express, Assert, Reinforce; stay Mindful, Appear confident, Negotiate. A DBT skill for asking for what you need.","relationships","skills"],
 ["Fact","Nature helps","Spending time in green spaces is associated with lower stress and better mood.","body",""],
 ["Practice","Loving-kindness","Silently repeat: 'May I be safe. May I be well. May I be at ease.' Then extend to others.","self-compassion","meditate"],
 ["Tip","Reduce caffeine after noon","Caffeine can stay in your system for many hours and disrupt sleep.","sleep",""],
 ["Myth-buster","People with mental illness aren't violent","People with mental illness are far more likely to be victims than perpetrators of violence.","stigma",""],
 ["Reflection","A small win","What's one thing you did today — however small — that you can be proud of?","mood","journal"],
 ["Skill","Urge surfing","Notice an urge as a wave that rises, peaks and falls. Breathe and observe without acting.","habits","breathe"],
 ["Fact","Social media and comparison","Passive scrolling and comparison are linked to lower mood. Active connection is more beneficial.","stress",""],
 ["Tip","Make a safety plan before you need one","A written plan for hard moments — warning signs, coping steps, people and services — is an evidence-based tool.","crisis","safety"],
 ["Practice","Coherent breathing","Breathe in for about five seconds and out for about five seconds for five minutes.","stress","breathe"],
 ["Fact","Early help matters","Treating mental health conditions early tends to lead to better outcomes.","therapy","care"],
 ["Reflection","What do you need right now?","Rest, connection, movement, nourishment, or expression? Choose one and offer it to yourself.","self-care","journal"],
 ["Skill","Behavior chain","Map the chain: trigger, thoughts, feelings, urges, action, consequence. Find one link to change.","emotions","journal"],
 ["Tip","Be kind to your future self","Prepare something small tonight that will make tomorrow easier.","self-care",""],
 ["Myth-buster","ADHD isn't only childhood","Many people continue to have ADHD as adults, and many are first diagnosed in adulthood.","adhd",""],
 ["Fact","Peer support helps","Connecting with people with lived experience can reduce isolation and increase hope.","connection",""],
 ["Practice","Mindful listening","Listen to sounds around you for two minutes without labeling them.","mindfulness","meditate"],
 ["Tip","Write it out","Expressive writing about difficult experiences for 15–20 minutes over a few days can improve wellbeing for many people.","emotions","journal"],
 ["Reflection","Who helped you today?","Notice the people, big or small, who supported you today.","gratitude","journal"],
 ["Skill","Wise mind","Pause and ask: what does my emotion say, what does reason say, and what does my wise mind know?","emotions","skills"],
 ["Fact","Grief has no timeline","Grief often comes in waves. Persistent, disabling grief can be helped by specialized therapy.","grief",""],
 ["Tip","Celebrate effort","Notice the effort you made, not only the result.","self-compassion",""]
];

window.PROMPTS = ["What's taking up the most space in my mind today?","What am I grateful for right now, and why?","What emotion did I feel most strongly today? Where did I feel it in my body?","What would I do today if I were being kind to myself?","What's one thing I'm avoiding, and what's one small step toward it?","When did I feel most like myself this week?","What drained my energy today? What restored it?","What would I like to let go of?","Describe a challenge you handled better than you expected.","What do I need to hear right now?","What are three things I like about myself?","Who could I reach out to this week?","What story am I telling myself about this situation? Is there another story?","What's in my control right now?","What did I learn about myself this month?","If my anxiety could talk, what would it say? What would I reply?","What does a good day look like for me?","What boundary do I need to set?","What am I looking forward to?","Write a letter to your younger self.","What values do I want to live by this week?","What small win can I celebrate today?","What's one thing I can forgive myself for?","How have I grown in the past year?","What does rest mean to me?","What brings me a sense of meaning?","What am I carrying that isn't mine to carry?","What would my wisest self advise me to do?","Where did I notice beauty today?","How do I want to feel tomorrow, and what would help?"];

window.DISTORTIONS = [["All-or-nothing thinking","Seeing things in black and white."],["Catastrophizing","Expecting the worst outcome."],["Mind reading","Assuming you know what others think."],["Fortune telling","Predicting a negative future."],["Overgeneralization","One event becomes 'always' or 'never'."],["Mental filter","Focusing only on the negatives."],["Discounting the positive","Insisting positives don't count."],["Should statements","Rigid rules for yourself or others."],["Labeling","'I'm a failure' instead of 'I made a mistake'."],["Personalization","Blaming yourself for things outside your control."],["Emotional reasoning","'I feel it, so it must be true.'"],["Magnification/minimization","Blowing up negatives or shrinking positives."]];

window.SKILLS = [
 ["TIPP","Distress tolerance (DBT)","For emotions at 7/10 or higher: Temperature (cool water on your face), Intense exercise for a few minutes, Paced breathing (exhale longer than inhale), Paired muscle relaxation."],
 ["STOP","Distress tolerance (DBT)","Stop — freeze. Take a step back. Observe your thoughts, feelings and the situation. Proceed mindfully, with your goals in mind."],
 ["ACCEPTS","Distress tolerance (DBT)","Distract with Activities, Contributing, Comparisons, Emotions (opposite ones), Pushing away, Thoughts, Sensations."],
 ["Self-soothe","Distress tolerance (DBT)","Comfort each of the five senses: something to see, hear, smell, taste and touch."],
 ["Radical acceptance","Distress tolerance (DBT)","Accepting reality as it is — not approving of it — to reduce suffering added by fighting what can't be changed."],
 ["Check the facts","Emotion regulation (DBT)","Identify the event, your interpretation, and whether your emotion and its intensity fit the facts."],
 ["Opposite action","Emotion regulation (DBT)","When an emotion doesn't fit the facts or isn't helpful, act opposite to its urge — all the way."],
 ["PLEASE","Emotion regulation (DBT)","Treat Physical iLlness, balance Eating, avoid mood-Altering substances, balance Sleep, get Exercise."],
 ["ABC","Emotion regulation (DBT)","Accumulate positive experiences, Build mastery, Cope ahead by rehearsing hard situations."],
 ["DEAR MAN","Interpersonal effectiveness (DBT)","Describe the situation, Express feelings, Assert your request, Reinforce; stay Mindful, Appear confident, Negotiate."],
 ["GIVE","Interpersonal effectiveness (DBT)","Be Gentle, act Interested, Validate, use an Easy manner — to keep relationships healthy."],
 ["FAST","Interpersonal effectiveness (DBT)","Be Fair, no excessive Apologies, Stick to values, be Truthful — to keep self-respect."],
 ["Wise mind","Mindfulness (DBT)","The overlap of emotion mind and reasonable mind: a calm, intuitive knowing."],
 ["Cognitive defusion","ACT","Notice thoughts as thoughts: 'I'm having the thought that…'. Thank your mind, then choose your action."],
 ["Values-based action","ACT","Identify what matters and take a small step toward it, even with discomfort present."],
 ["Behavioral experiment","CBT","Test a prediction in real life: write the prediction, do the experiment, record what actually happened."],
 ["Problem solving","CBT","Define the problem, brainstorm solutions, weigh pros and cons, choose, plan, try, review."],
 ["Grounding","Trauma care","Reconnect with the present through the senses: name objects, feel your feet, hold something cold, describe your surroundings."]
];

window.THERAPIES = [
 ["Cognitive behavioral therapy (CBT)","Identifies and changes unhelpful thought and behavior patterns. Strong evidence for depression, anxiety, insomnia, eating disorders and more."],
 ["Dialectical behavior therapy (DBT)","Skills in mindfulness, distress tolerance, emotion regulation and interpersonal effectiveness. Developed for BPD and self-harm."],
 ["Acceptance and commitment therapy (ACT)","Builds psychological flexibility: accepting difficult thoughts and feelings while acting on values."],
 ["Exposure and response prevention (ERP)","The leading therapy for OCD: facing triggers while resisting compulsions."],
 ["EMDR","A structured therapy for trauma using bilateral stimulation while processing memories."],
 ["Cognitive processing therapy (CPT) and prolonged exposure (PE)","Trauma-focused therapies with strong evidence for PTSD."],
 ["Interpersonal therapy (IPT)","Focuses on relationships, role transitions, grief and conflict. Effective for depression."],
 ["Psychodynamic therapy","Explores how past experiences and unconscious patterns shape present feelings and relationships."],
 ["Mindfulness-based cognitive therapy (MBCT)","Combines mindfulness and CBT to prevent depression relapse."],
 ["Schema therapy","Addresses deep-rooted patterns from childhood; used for personality difficulties and chronic issues."],
 ["Compassion-focused therapy (CFT)","Builds self-compassion to counter shame and self-criticism."],
 ["Family and couples therapy","Works with relationships and systems; includes family-based treatment for eating disorders and emotionally focused therapy for couples."],
 ["Mentalization-based treatment (MBT)","Improves understanding of your own and others' mental states. Effective for BPD."],
 ["Solution-focused brief therapy","Short-term work focusing on goals and strengths rather than problems."],
 ["Person-centered and humanistic therapy","Empathic, non-directive support for self-understanding and growth."],
 ["Group therapy and peer support","Learning and healing alongside others with similar experiences."],
 ["Medication management","A psychiatrist, primary care doctor or psychiatric nurse practitioner prescribes and monitors medication."],
 ["Neuromodulation","TMS, ECT and other treatments for severe or treatment-resistant conditions, delivered by specialists."]
];

window.PROFESSIONALS = [
 ["Psychiatrist","A medical doctor specializing in mental health. Diagnoses, prescribes medication, and may offer therapy."],
 ["Psychologist","Holds a doctoral degree (in most countries). Provides assessment, diagnosis and psychotherapy."],
 ["Licensed counselor or therapist","Titles include LPC, LMHC, LCSW, LMFT (US), or accredited counselors elsewhere. Provides talking therapy."],
 ["Psychiatric nurse practitioner","Advanced practice nurse who can diagnose and prescribe in many places."],
 ["Primary care doctor (GP)","Often the first step: assessment, initial treatment and referrals."],
 ["Peer support specialist","Someone with lived experience trained to support others."],
 ["Coach","Helps with goals, habits and performance. Not a licensed clinician and does not treat mental illness."]
];

window.CARE_LINKS = [
 ["Psychology Today therapist directory","Search therapists by location, insurance, and specialty.","https://www.psychologytoday.com/us/therapists"],
 ["Open Path Collective","Affordable therapy sessions with sliding-scale fees (US).","https://openpathcollective.org"],
 ["FindTreatment.gov","SAMHSA's locator for mental health and substance use treatment (US).","https://findtreatment.gov"],
 ["NHS Talking Therapies","Free NHS therapy for anxiety and depression; self-refer in England.","https://www.nhs.uk/mental-health/talking-therapies-medicine-treatments/talking-therapies-and-counselling/nhs-talking-therapies/"],
 ["Inclusive Therapists","Directory of culturally responsive and identity-affirming therapists.","https://www.inclusivetherapists.com"],
 ["Therapy for Black Girls","Directory of therapists for Black women and girls.","https://therapyforblackgirls.com"],
 ["BetterHelp","Online therapy subscription service with licensed therapists.","https://www.betterhelp.com"],
 ["Talkspace","Online therapy and psychiatry, often covered by insurance in the US.","https://www.talkspace.com"],
 ["7 Cups","Free peer listening and paid online therapy.","https://www.7cups.com"],
 ["Postpartum Support International","Perinatal mental health support and provider directory.","https://www.postpartum.net"]
];

window.LIBRARY = {
 orgs:[["NAMI — National Alliance on Mental Illness","Education, support groups and advocacy (US).","https://www.nami.org"],["Mental Health America","Screening tools and resources (US).","https://mhanational.org"],["NIMH — National Institute of Mental Health","Research-based information on conditions.","https://www.nimh.nih.gov/health"],["SAMHSA","Substance use and mental health services (US).","https://www.samhsa.gov"],["Mind","Mental health charity (England and Wales).","https://www.mind.org.uk"],["Rethink Mental Illness","Support for people with severe mental illness (UK).","https://www.rethink.org"],["Beyond Blue","Depression and anxiety support (Australia).","https://www.beyondblue.org.au"],["Black Dog Institute","Research and resources on mood disorders (Australia).","https://www.blackdoginstitute.org.au"],["CAMH","Center for Addiction and Mental Health (Canada).","https://www.camh.ca"],["World Health Organization — Mental health","Global facts and guidance.","https://www.who.int/health-topics/mental-health"],["Anxiety & Depression Association of America","Anxiety and depression resources.","https://adaa.org"],["International OCD Foundation","OCD information and therapist directory.","https://iocdf.org"],["National Alliance for Eating Disorders","Helpline and treatment finder (US).","https://www.allianceforeatingdisorders.com"],["Beat","Eating disorder charity (UK).","https://www.beateatingdisorders.org.uk"],["Depression and Bipolar Support Alliance","Peer support for mood disorders.","https://www.dbsalliance.org"],["National Center for PTSD","Trauma resources from the US VA.","https://www.ptsd.va.gov"],["CHADD","ADHD resources and support.","https://chadd.org"],["Autistic Self Advocacy Network","Autistic-led advocacy and resources.","https://autisticadvocacy.org"],["The JED Foundation","Mental health for teens and young adults.","https://jedfoundation.org"],["American Foundation for Suicide Prevention","Suicide prevention and loss support.","https://afsp.org"],["SMART Recovery","Science-based mutual help for addiction.","https://www.smartrecovery.org"],["Al-Anon Family Groups","Support for families of people who drink.","https://al-anon.org"]],
 books:[["Feeling Good","David D. Burns","CBT self-help classic for depression."],["Mind Over Mood","Dennis Greenberger & Christine Padesky","CBT workbook used by many therapists."],["The Happiness Trap","Russ Harris","An introduction to ACT."],["Self-Compassion","Kristin Neff","The science and practice of self-compassion."],["The Dialectical Behavior Therapy Skills Workbook","Matthew McKay, Jeffrey Wood & Jeffrey Brantley","Practical DBT skills."],["The Anxiety and Phobia Workbook","Edmund Bourne","Comprehensive anxiety toolkit."],["Quiet Your Mind and Get to Sleep","Colleen Carney & Rachel Manber","CBT-I for insomnia with depression or anxiety."],["Stop Obsessing!","Edna Foa & Reid Wilson","Self-help for OCD."],["Taking Charge of Adult ADHD","Russell Barkley","Practical guide to adult ADHD."],["The Bipolar Disorder Survival Guide","David Miklowitz","Evidence-based guide for people with bipolar and families."],["Overcoming Binge Eating","Christopher Fairburn","CBT-based self-help."],["It's OK That You're Not OK","Megan Devine","On grief without platitudes."],["Burnout","Emily Nagoski & Amelia Nagoski","Understanding and completing the stress cycle."],["Wherever You Go, There You Are","Jon Kabat-Zinn","Mindfulness introduction."],["Maybe You Should Talk to Someone","Lori Gottlieb","A therapist's view of therapy."],["An Unquiet Mind","Kay Redfield Jamison","Memoir of bipolar disorder."],["I Am Not Sick, I Don't Need Help!","Xavier Amador","Helping loved ones with limited insight."],["Hold Me Tight","Sue Johnson","Emotionally focused approach to relationships."]],
 podcasts:[["The Happiness Lab","Dr. Laurie Santos on the science of wellbeing."],["Ten Percent Happier","Meditation and mental health interviews."],["Therapy for Black Girls","Mental health conversations centring Black women."],["Terrible, Thanks for Asking","Honest stories about hard times."],["The Anxiety Coaches Podcast","Practical tools for anxiety."]]
};

/* Feature coverage — features commonly found across leading mental health apps and sites, and where Harbor provides them. */
window.FEATURES = [
 ["Daily mood check-in and mood charts","","mood"],["Journaling with prompts","","journal"],["AI conversational support","","companion"],["CBT thought records","","thoughts"],["Guided breathing","","breathe"],["Meditation timer and guided practices","","meditate"],["Structured multi-day courses","","coaching"],["Coaching and goal setting","","goals"],["Validated screeners (PHQ-9, GAD-7…)","","screen"],["Condition encyclopedia","","library"],["Crisis resources and safety planning","","crisis"],["DBT skills library","","skills"],["Sleep diary and CBT-I","","sleep"],["Habit tracker","","habits"],["Gratitude practice","","journal"],["Grounding for trauma and panic","","grounding"],["Worry time tool","","worry"],["Exposure ladder","","exposure"],["Behavioral activation planner","","activation"],["Therapist directory and choosing care","","care"],["Session prep and therapy notes","","care"],["Insights and trend reports","","insights"],["Personalized content feed with frequency","","feed"],["Text-to-speech guided reading","","companion"],["Data export and deletion","","settings"],["Progressive muscle relaxation","","pmr"],["Values clarification","","values"],["Problem-solving tool","","problem"],["Medication and appointment log","","care"],["Peer and support group directory","","resources"]
];
