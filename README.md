# Tuno

Home screen for Tuno, the NeuraEase companion. It shows the current state orb, a short suggestion, and a check-in.

## Onboarding

The tour covers the current reading, state meanings, the accuracy check-in, Dive deeper, and the hour strip. The navigation buttons stay in the same position across all five steps.

Select a **Preview state** button beside the phone (above it on narrow screens) to jump to step 2. The orb, explanation, and checked row in **All states** update together. The selection sets the sample NOW reading until you pick another state or reload. Other hours keep their sample readings.

The state panel extends to the bottom of the phone, stopping above Skip, Back, and Next during the tour. Swipe or scroll inside the list, or focus it and use the up and down keys.

The browser remembers when you skip or complete the tour. Choose **Replay tour** above the phone to start again from step 1.

## What you can do

- Tap the orb on Home or during step 1 to see the displayed state’s meaning and all six states without tour controls. Use the top-right × or Escape to return to Home at the same hour. In the guided tour, use Next to see the same information with navigation.
- Move across the hour strip to look two hours back and two hours ahead.
- Switch to Dive deeper to see the loads behind the state.
- On Home or during step 3, choose Accurate, Close enough, or Not quite to open two grounding questions. The answers are optional and aren’t saved or sent anywhere. Close the check-in to return to the same step.
- Open Trends, Profile, and Tuno from the bottom bar.
- Replay the tips from Profile, or open the app with `?tips=1`.

The reads, trends, and Tuno replies in this preview are sample data. No wearable is connected.

## Run locally

```bash
npm install
npm run dev
```

The dev server listens on the port you pass to Next, for example `npm run dev -- --port 43147`.
