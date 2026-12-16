---
# Written by hand: Brainbit is built outside AppHive (repo ~/code/nilesh/brainbit).
# Keep data_collected in step with the Play Data safety form (docs/store/play-forms.md there).
# The launch build ships Firebase Analytics; ads are off (add admob + google-ump when they go on).
name: Brainbit
tagline: Daily brain games in 5 minutes a day
summary: Brainbit is a 5-minute daily mind workout with 8 quick puzzle games for memory, focus, logic, maths and speed. No sign-up, and it works offline.
category: GameApplication
play_url: https://play.google.com/store/apps/details?id=com.nileshapps.brainbit
package_name: com.nileshapps.brainbit
icon: /apps/brainbit/icon.svg
accent: '#5b3df0'
og_image: /apps/brainbit/feature-graphic.png
# Closed testing until production launch: switch to live then (the blog posts say "coming soon" too).
play_status: coming_soon
screenshots:
  - src: /apps/brainbit/screenshot-1.png
    alt: Home screen with today's daily challenge, brain points and daily missions
  - src: /apps/brainbit/screenshot-2.png
    alt: Color Confusion game, where you tap the ink colour of a colour word
  - src: /apps/brainbit/screenshot-3.png
    alt: Brain Profile with ratings for memory, focus, logic, math, speed and visual skills
features:
  - title: One daily challenge for everyone
    description: Five games a day with the same puzzles for every player. Monday is the easiest and Sunday the toughest, and you can share your result with friends.
  - title: 8 games, 30 levels each
    description: Number Memory, Color Confusion, Pattern Master, Match Pairs, Quick Maths, Odd One Out, Reaction Test and Shape Rotation.
  - title: Play your way
    description: Classic, Timed, Relaxed and Hard modes. Levels adjust as you play, and hints help when you are stuck.
  - title: Watch your progress
    description: A Brain Profile with six skills, brain points, levels, streaks, achievements and daily missions.
  - title: Offline and private
    description: Everything works without internet and your progress stays on your phone. There is no account to create.
faq:
  - q: Do I need an account or internet?
    a: No. Brainbit works fully offline and has no sign-up. Your progress is saved only on your phone.
  - q: Who is Brainbit for?
    a: Players aged 13 and up who enjoy short puzzles. It is a fun mental exercise, not a medical or educational test.
  - q: How do hints work?
    a: You get 3 hints per practice game and 2 per daily game. A hinted answer scores half points. The Expert challenge has no hints.
locales: [en, hi]
data_collected: [firebase-analytics]
# Brainbit asks every player on first launch (Allow / No thanks) before analytics starts.
consent: in_app
on_device:
  - Your scores, streaks, levels, achievements and game history, saved in a local database on your phone.
  - Your settings, such as sound, language and the reminder time, and your player name if you add one.
  - Uninstalling the app or using Reset progress in Settings deletes all of it.
permissions:
  - name: Notifications
    reason: Only for the optional daily reminder. Android asks you when you switch the reminder on, and it stays off until you do.
  - name: Run at startup
    reason: Re-schedules your daily reminder after the phone restarts.
  - name: Vibration
    reason: Short taps of feedback during games. You can turn it off in Settings.
  - name: Internet
    reason: Used only for anonymous usage statistics, and only if you allow them. All games work offline.
terms_notes:
  - Brainbit is a game for fun. It does not measure intelligence and makes no claims about improving memory, health or school results.
contact_email: nlagdhir@gmail.com
updated_at: 2026-12-14
draft: false
i18n:
  hi:
    name: Brainbit
    tagline: रोज़ 5 मिनट के ब्रेन गेम्स
    summary: Brainbit रोज़ की 5 मिनट की दिमागी कसरत है, जिसमें मेमोरी, फ़ोकस, लॉजिक, गणित और रफ़्तार के 8 छोटे पज़ल गेम हैं। न साइन-अप, और बिना इंटरनेट चलता है।
    features:
      - title: सबके लिए एक जैसा रोज़ का चैलेंज
        description: रोज़ 5 गेम, हर खिलाड़ी के लिए एक जैसे पज़ल। सोमवार सबसे आसान, रविवार सबसे कठिन, और अपना नतीजा दोस्तों से शेयर करें।
      - title: 8 गेम, हर गेम में 30 लेवल
        description: Number Memory, Color Confusion, Pattern Master, Match Pairs, Quick Maths, Odd One Out, Reaction Test और Shape Rotation।
      - title: अपने तरीके से खेलें
        description: Classic, Timed, Relaxed और Hard मोड। खेलते-खेलते लेवल बदलते हैं, और अटकने पर हिंट मदद करते हैं।
      - title: अपनी प्रगति देखें
        description: छह स्किल वाली ब्रेन प्रोफ़ाइल, ब्रेन पॉइंट, लेवल, स्ट्रीक, उपलब्धियाँ और रोज़ के मिशन।
      - title: ऑफ़लाइन और निजी
        description: सब कुछ बिना इंटरनेट चलता है और आपकी प्रगति आपके फ़ोन पर ही रहती है। कोई अकाउंट नहीं बनाना पड़ता।
    faq:
      - q: क्या अकाउंट या इंटरनेट चाहिए?
        a: नहीं। Brainbit पूरी तरह ऑफ़लाइन चलता है और इसमें साइन-अप नहीं है। आपकी प्रगति सिर्फ़ आपके फ़ोन पर सेव होती है।
      - q: Brainbit किसके लिए है?
        a: 13 साल और उससे बड़े खिलाड़ियों के लिए जिन्हें छोटे पज़ल पसंद हैं। यह एक मज़ेदार दिमागी कसरत है, कोई मेडिकल या शैक्षिक टेस्ट नहीं।
      - q: हिंट कैसे काम करते हैं?
        a: प्रैक्टिस गेम में 3 और रोज़ के गेम में 2 हिंट मिलते हैं। हिंट लेकर दिया गया जवाब आधे पॉइंट देता है। Expert चैलेंज में हिंट नहीं हैं।
---

Brainbit turns a few spare minutes into a quick, colourful mind workout. Each day brings a new challenge of five short games, the same for every player, so you can compare results with friends. Between dailies you can practise any of the eight games in the mode you like, and your Brain Profile shows how each skill is moving.

The app is small, works without internet and keeps your progress on your phone. It is made for players aged 13 and up.
