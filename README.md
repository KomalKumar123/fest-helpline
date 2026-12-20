# Fest Helpline

A help desk for college fests, built with the MERN stack.

## The problem

Students register and pay for fest events online. Sometimes the money is deducted but the payment stays pending, or the pass never appears. They message whoever they can find, so requests get lost. Organisers read the same complaint again and again without noticing that it is one fault affecting many people.

Fest Helpline gives participants one place to report a problem and follow the answer. It also groups similar reports, so organisers can see a shared fault at a glance.

## Features

**Participants**

- Report a payment, pass, registration or website problem
- Get a ticket code, then track the ticket with the code and email
- Reply to organisers; replying to a resolved ticket opens it again

**Organisers** (passcode needed)

- See similar requests grouped together, with a short summary, common words and an example message
- Get a "Probably a problem on our side" warning when 3 or more people report the same thing
- Search and filter tickets, assign them, reply, resolve and delete
- A ticket cannot be resolved without an answer for the participant

## Screenshots

![Home page](docs/home.jpg)

![Participant's ticket](docs/ticket.jpg)

![Help desk with grouped problems](docs/desk.jpg)

## Technologies

| Part | Used |
| --- | --- |
| Database | MongoDB, Mongoose |
| Backend | Node.js, Express |
| Frontend | React, React Router, webpack |
| Tests | Node's built-in test runner, Supertest |

## Architecture

```
React (5173)  ──/api──>  Express (5000)  ──Mongoose──>  MongoDB (27017)
```

```
server/src/
  server.js       connects to MongoDB and starts the app
  app.js          puts the routes and middleware together
  routes/         which URL calls which function
  controllers/    handle each request
  models/         the Ticket schema and its validation
  middleware/     passcode check, error responses
  utils/          grouping, status rules, small helpers
client/src/
  api.js          every request to the server
  pages/          one file per page
  components/     parts used by the pages
```

### How similar tickets are grouped

The code is in `server/src/utils/clusterTickets.js`.

1. Take the useful words from each message, and ignore words like "the" and "please".
2. Replace words that mean the same thing, so "debited" and "cut" both become "deducted".
3. Compare two messages: shared words ÷ all different words (Jaccard similarity).
4. If the result is 0.3 or more and the category is the same, they go in one group.
5. Count different email addresses, so one person writing three times counts once.

The summary is built from these counts. It does not use an AI service, so it is free and works offline.

### API

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/tickets` | Create a ticket |
| POST | `/api/tickets/track` | Get a ticket by code and email |
| POST | `/api/tickets/reply` | Participant sends a message |
| GET | `/api/desk/stats` | Number of tickets by status |
| GET | `/api/desk/clusters` | Groups of similar unresolved tickets |
| GET | `/api/desk/tickets` | List; accepts `search`, `status`, `category` |
| GET | `/api/desk/tickets/:id` | One ticket |
| PATCH | `/api/desk/tickets/:id` | Assign |
| PATCH | `/api/desk/tickets/:id/status` | Change status |
| POST | `/api/desk/tickets/:id/replies` | Organiser replies |
| DELETE | `/api/desk/tickets/:id` | Delete |

All `/api/desk` requests need the `x-organiser-passcode` header.

## Setup

You need Node.js 20.19 or newer, and MongoDB on port 27017. With Docker installed, this starts MongoDB:

```
docker compose up -d
```

Set up the server. `npm run seed` adds sample tickets if the database is empty.

```
cd server
npm install
cp .env.example .env
npm run seed
```

Set up the website:

```
cd client
npm install
```

## Run

Use two terminals:

```
cd server
npm run dev
```

```
cd client
npm run dev
```

Open http://localhost:5173. The organiser passcode is the `ORGANISER_PASSCODE` value in `server/.env`.

## Testing

```
cd server
npm test
```

MongoDB must be running. The tests use a separate `fest-helpline-test` database and delete it afterwards. They cover validation, ticket tracking, the passcode, status rules, two organisers acting at once, messages, search and grouping.

## Known limitations

- All organisers share one passcode. Real use would need separate accounts, HTTPS and a limit on wrong attempts.
- The app does not connect to a payment gateway. Organisers check the payment reference themselves.
- No emails are sent, so participants must save their ticket code.
- Grouping compares words, not meaning. It works for English text and the synonyms listed in the code.
- The desk shows the newest 100 matching tickets and does not refresh by itself.
- The website has no automated tests; its main flows were checked by hand in the browser.
- `npm audit` may report moderate issues in `html-webpack-plugin`'s dependencies, which are used only when building.

## AI development experience

I used an AI assistant to generate the first version from my problem statement and feature ideas.

Code0 was then used on the finished code.

### Code0 activity 1: tracing a request from the button to the database

- **Asked:** trace what happens when an organiser clicks "Mark as resolved", step by step, until MongoDB is updated, naming the file and function each time.
- **How it helped:** Code0 read the repository and gave a 12-step path from the React page, through the Express API, to the MongoDB update and back to the page. It also explained how errors reach the user and why the controllers need no `try/catch` in Express 5.
- **What was checked:** the last steps were compared with `updateTicket.js`, `errorHandler.js` and `DeskTicketPage.jsx`, and they matched. The 409 conflict it describes is covered by the test "when two organisers resolve at once, only one succeeds".
- **Outcome:** no code change was needed. The trace is a guide to how the parts connect.

![End of the Code0 trace](docs/code0-trace.jpg)

### Code0 activity 2: adding a missing test

- **Asked:** add one test showing that a participant message over 1000 characters is rejected and that the timeline does not change.
- **How it helped:** Code0 wrote the test in `server/tests/tickets.test.js` in the same style as the others. It also pointed out that the website stops at 900 characters, so this test covers people who call the API directly.
- **What was checked:** the change was read line by line and the full test suite was run. The length check was then removed from `readText.js` on purpose: only the new test failed. The check was put back.
- **Outcome:** the test was kept as Code0 wrote it.

### Code0 activity 3: reviewing the server for bugs and security problems

- **Asked:** list the 3 most important problems in the server folder, with the file, the reason and a fix, without changing anything.
- **How it helped:** it found a real bug that the tests had missed.
- **What was checked:** each finding was compared with the code and, where possible, tested.

| Finding | Result of the check | Outcome |
| --- | --- | --- |
| A reply is rejected and lost if someone changes the status at the same moment | Real. A new test failed on the old code. | Fixed in `updateTicket.js`. Code0's suggested fix could have left a reply unseen on a ticket that had just been resolved, so that case still asks the user to reload. |
| A very long email could freeze the server for about 5 seconds | Not a problem in the app. The pattern is slow on its own, but Mongoose checks the 120-character limit first and stops there. | Pattern left unchanged. A test now guards this. |
| The shared organiser passcode can be guessed, because wrong attempts are not limited | Real. | Not fixed. Listed under known limitations. |

![Code0 explaining the lost reply bug](docs/code0-review.jpg)
