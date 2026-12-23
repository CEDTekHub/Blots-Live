# Blots Live

A 3D quiz game for the classroom. Students join on their own iPads, phones or laptops, answer questions to grow a garden, and stop the blots together on the big screen.

**Play the solo game now:** https://cedtekhub.github.io/Blots-Live/

**Download the classroom version:** [Windows](https://github.com/CEDTekHub/Blots-Live/raw/main/downloads/Blots-Live-Windows.zip) · [Mac](https://github.com/CEDTekHub/Blots-Live/raw/main/downloads/Blots-Live-Mac.zip)

![Blots Live](share.jpg)

## Two ways to play

- **Solo:** plays in the browser. Nothing to install.
- **Live class:** runs on the teacher's computer. Show the teacher window on the class screen, and students scan the QR code to join. It works over the school Wi-Fi without internet.

## What the live version does

- Ten rounds, including Team tug, Treasure map, Relay, Secret blot and Boss rush, or everyone at their own speed
- Live ranking, a replay of the best moments, and a podium
- Questions and choices are shuffled on every device
- Add your own questions by typing or uploading a file, with pictures and recorded sounds
- A garden for each class, and missed questions that come back on later days
- Students can write questions, and the teacher approves them first
- Students need only a nickname. There are no accounts, and results stay on the teacher's computer.

## Run it from the code

Needs [Node.js](https://nodejs.org) and nothing else.

```
cd live
node server.js
```

Then open http://localhost:3100/teacher on the same computer.

## Tests

```
cd live
node --test --test-force-exit
```

Made by CedTEKHub. Other people's work in this project is listed in [THIRD-PARTY.md](THIRD-PARTY.md).
