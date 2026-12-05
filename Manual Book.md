# BloomTracker Manual Book

BloomTracker is a simple record book for flower farms. It keeps workers and wages, harvest, stock, buyers, orders, payments, delivery and expenses in one place, in English or Bangla, on a phone or a computer.

> **Prototype note:** BloomTracker is a front-end prototype. Everything you enter is saved only in your own browser on your own device. Nothing is sent to a server, and the numbers you first see are sample data.

---

## Contents

1. [Getting started](#1-getting-started)
2. [Find your way around](#2-find-your-way-around)
3. [Roles: who sees what](#3-roles-who-sees-what)
4. [Dashboard](#4-dashboard)
5. [Workforce](#5-workforce)
6. [QR attendance and ID cards](#6-qr-attendance-and-id-cards)
7. [Production](#7-production)
8. [Inventory](#8-inventory)
9. [Buyers](#9-buyers)
10. [Orders and sales](#10-orders-and-sales)
11. [Payments and dues](#11-payments-and-dues)
12. [Delivery](#12-delivery)
13. [Expenses](#13-expenses)
14. [Reports](#14-reports)
15. [Decent Work (SDG 8.3)](#15-decent-work-sdg-83)
16. [Activity log](#16-activity-log)
17. [Settings: language, theme and data](#17-settings-language-theme-and-data)
17A. [AI assistant (Gemini)](#17a-ai-assistant-gemini)
18. [A typical day on the farm](#18-a-typical-day-on-the-farm)
19. [Troubleshooting](#19-troubleshooting)
20. [Glossary](#20-glossary)

---

## 1. Getting started

**Open the app**

1. Go to **https://brooker.craftik.bd**.
2. Tap **Open the demo** (or **Open the dashboard**). The app opens at `/app.html`.

**Add it to your phone's home screen (optional)**

- **iPhone (Safari):** tap the Share button, then **Add to Home Screen**.
- **Android (Chrome):** open the menu (three dots), then **Add to Home screen** or **Install app**.

Once added, BloomTracker opens like an app, and its screens still open when the internet is weak.

**What you need**

- Any modern browser: Safari, Chrome, Edge or Firefox.
- A camera only if you want to scan worker ID cards.

---

## 2. Find your way around

| Part | Where | What it does |
|---|---|---|
| **Menu** | Left side on a computer. On a phone, tap the menu button at the top left. | Opens every page you are allowed to use. |
| **Bottom bar** | Phones only, at the bottom of the screen | Quick taps to the most used pages. **More** opens the full menu. |
| **View as** | Top of the menu, or the role chip under the page title on a phone | Switches the role you are working as (see [Roles](#3-roles-who-sees-what)). |
| **Search** | Magnifier button at the top, or press **Ctrl + K** (**Cmd + K** on a Mac) or **/** | Jump to any page or start an action, such as *Record harvest* or *New order*, by typing a few letters. |
| **বাংলা / English** | Top bar | Switches the whole app between Bangla and English. |
| **Sun / moon button** | Top bar | Switches between light and dark mode. |

**Undo:** after most changes, a small message appears at the bottom with an **Undo** button. Tap it within a few seconds to reverse the change.

---

## 3. Roles: who sees what

Choose the role under **View as** at the top of the menu. On a phone, tap the small role chip under the page title (for example **Farm Manager ▾**): a sheet slides up with large buttons for every role. Each role sees only what it needs.

| Page | Society Admin | Farm Manager | Staff | Farmer |
|---|:-:|:-:|:-:|:-:|
| Dashboard | Yes | Yes | | |
| Workforce | Yes | Yes | Attendance and day labour only | |
| Production | Yes | Yes | Yes | Yes |
| Inventory | Yes | Yes | | Yes |
| Buyers, Orders and Sales, Payments and Dues, Delivery, Expenses, Reports | Yes | Yes | | |
| Decent Work (SDG 8.3), Activity log | Yes | Yes | | |
| My ID card | | Yes | Yes | Yes |

**Attendance signage** is a fifth option under **View as**. It turns the device into a wall-mounted attendance kiosk (see [section 6](#6-qr-attendance-and-id-cards)).

- **Society Admin** and **Farm Manager** see everything, including money.
- **Staff** handle attendance, day labour and harvest entries.
- **Farmers** record harvest and check stock.

---

## 4. Dashboard

The first page for admins and managers. It shows today at a glance:

- **Greeting card** with how many staff are present today (for example *7 / 8 staff present*).
- **Quick actions:** buttons such as **+ Add expense** and **+ Record harvest**.
- **Today's numbers:** harvested today, stock available, sold today, damaged or wasted today, day labour today, orders, sales, payments received and outstanding dues.
- **Charts:** harvest and orders over the last 14 days, and today's planned versus actual harvest.
- **Alerts:**
  - **Low supply:** a farm supply is below its minimum.
  - **Overdue payment:** a buyer has passed their due date.
  - **Pending delivery:** an order is still waiting to go out.

Use the menu to go to the page behind an alert, for example **Payments and Dues** for an overdue payment.

---

## 5. Workforce

Workforce has four tabs. Staff see only **Attendance** and **Day labour**.

### Attendance

The list shows every employee for today.

- Tap **Check in** when a worker arrives and **Check out** when they leave.
- Tap **Absent** for a worker who did not come.
- Anyone who checks in after **7:15 AM** is marked **Late**.
- **Scan ID cards** opens the QR scanner (see [section 6](#6-qr-attendance-and-id-cards)).

### Day labour

For temporary and daily workers.

1. Tap **+ Add day labourer**.
2. Enter the name, date, task (for example harvesting or packing), number of days (half days are allowed) and the daily rate.
3. Save. The entry shows as unpaid until you tap **Pay now**.

### Employees

The permanent staff list with ID, role, type, salary and phone.

- **+ Add employee** adds a new worker. They get an ID such as `E109`.
- **ID cards** opens printable QR ID cards for every worker.

### Wages

Wage records for employees and day labourers, showing what has been paid and what is still owed.

---

## 6. QR attendance and ID cards

Workers do not need a phone. Each worker gets a printed ID card with their profile picture and a QR code, and one supervisor phone or a wall tablet scans everyone. Every worker has an illustrated profile picture, drawn automatically, that appears on their card, in the attendance list and on every scan.

### Print the ID cards

1. Go to **Workforce → Employees**.
2. Tap **ID cards**. A card appears for every worker, with name, role, ID and QR code.
3. Tap **Print**. Cards print at standard ID-card size, three to a row.
4. Cut them out. Laminating them helps them last in the field.

### Scan attendance

1. Go to **Workforce → Attendance** and tap **Scan ID cards**.
2. Allow camera access when the browser asks.
3. Choose a mode at the top:
   - **Auto:** the first scan of the day checks a worker in. Their next scan checks them out, but only **one hour or more after check-in**.
   - **Check in:** every scan is a check-in.
   - **Check out:** every scan is a check-out.
4. Hold each card inside the pink frame. A soft chime and a green flash confirm the scan. A result card shows the worker's **profile picture**, name, role and ID, the check-in time, **On time** or **Late by** how long, and this month's days present and late arrivals. At check-out it also shows the hours worked.
5. Scanning keeps going, so hold up the next card right away. The list under the camera shows every scan, and the counter shows how many are present.
6. Tap **X** (or press **Esc**) to close. The attendance list updates.

**One-hour check-out lock:** after a worker checks in, a countdown starts (**Check-out opens in 59:59**). Until it ends, scanning their card again does not check them out; the card shows *Too early to check out* with the time left. Scanning carries on for everyone else. When the hour is up, the countdown changes to **Can check out now**. A manager can still use the **Check out** button on the attendance list for an early leave.

**Sounds:** a rising chime for check-in, a falling chime for check-out, two soft notes for "already done or too early", and a low tone for an unknown card. Phones also vibrate.

**Switch camera:** tap the round camera button at the top right to swap between the back and front camera. The app remembers your choice next time.

**What the colours mean**

| Colour | Meaning |
|---|---|
| Green | Checked in or checked out |
| Yellow | Already checked in or out, too early to check out, or not checked in yet. Nothing changed. |
| Red | Unknown ID, or not a BloomTracker card |

### My ID card (on your own phone)

Farm managers, staff and farmers have a **My ID card** page in the menu (and **My ID** in the phone's bottom bar). It shows your own card and QR code, whether you have checked in today, and your last 7 days of attendance.

- Show the code on your phone to the attendance tablet or the supervisor's phone. Turn the screen brightness up.
- **Print my card** prints just your card.
- In the demo, choose whose card to show under **Demo: show the card for**.

### Attendance signage (wall-mounted tablet)

Use a spare tablet or phone fixed to the wall at the farm gate.

1. Open BloomTracker on the tablet and choose **View as → Attendance signage**.
2. The screen becomes a full-screen kiosk: a large clock and date, the camera, today's count and the latest scans. The menu and other pages are hidden.
3. Workers walk up and hold their ID card to the camera. A large greeting appears, for example *Good morning, Rahim Uddin · Checked in 06:58 · On time*. When they leave, the next scan says *Goodbye* and checks them out.
4. To leave kiosk mode, **press and hold Hold to exit** for 1.5 seconds. The device returns to the Farm Manager view.

Tips: keep the tablet plugged in, turn off auto-lock, and place it where the card can be held 15–30 cm from the camera.

**No camera?** Tap **No camera? Try a sample scan**. You can then type an ID (for example `E101`) and tap **Mark**, or tap a worker's name to simulate a scan.

> The camera works only on a secure page (`https://`). The public site already is.

---

## 7. Production

Record each day's harvest.

1. Tap **+ Record harvest**.
2. Choose the date, farm, flower, quantity (stems or bunches), grade (**A**, **B** or **C**) and how many were damaged.
3. Save. The harvest is added to stock right away.

The page also shows:

- **Harvest log:** every harvest entry, newest first.
- **Harvest by flower, last 14 days:** a chart per flower.
- **Today, planned vs actual:** how today's harvest compares with the plan for each flower.

---

## 8. Inventory

### Flower stock

For each flower, stock is worked out automatically:

**Available = harvested − damaged or wasted − sold − reserved for open orders**

Stock is split by grade (A, B, C). **Stock adjustment** lets you record extra wastage (for example flowers past freshness) or a correction, with a reason.

### Farm supplies

Cartons, wrap, fertilizer, pesticide, rubber bands and other supplies, each with a minimum level.

- Tap **Update** to change the quantity after buying or using supplies.
- When a supply falls below its minimum, a **Low supply** alert appears on the dashboard.

---

## 9. Buyers

The list of buyers and customers: shop or company name, city, contact person, phone and preferred flower.

- **+ Add buyer** adds a new one.
- The **Search** box filters buyers by name or city.
- Each row shows the buyer's number of orders, total ordered and what they still owe.

---

## 10. Orders and sales

1. Tap **+ New order**.
2. Choose the buyer, flower, quantity, price per stem or bunch, any discount, and the requested delivery date.
3. Save. The order starts as **Pending**, and its quantity is reserved from stock.

Use the filters **All**, **Pending**, **Dispatched**, **Delivered** and **Cancelled** to narrow the list.

**Order steps**

| Status | What it means | Button to move on |
|---|---|---|
| **Pending** | Order taken, not sent yet | **Dispatch** |
| **Dispatched** | On the way | **Mark delivered** or **Confirm delivery** |
| **Delivered** | Received by the buyer. Counts as sold. | **Record payment** if money is still due |
| **Cancelled** | Will not go ahead. Reserved stock returns. | — |

Tap **Cancel** on an order to cancel it.

---

## 11. Payments and dues

- **Unpaid orders:** every order with money still due, with its due date. Tap **Record payment**, enter the amount, date and method (**Cash**, **bKash**, **Nagad** or **Bank**), and save. Part payments are fine. The rest stays as due.
- **Outstanding by buyer:** the total each buyer owes.
- **Recent payments:** the latest money received.

Orders past their due date show as **Overdue payment** alerts on the dashboard.

---

## 12. Delivery

All orders being sent or recently delivered, with vehicle (pickup van, covered van, truck or bus parcel), destination, transport cost and loading cost. Use **Dispatch** and **Mark delivered** here as well.

---

## 13. Expenses

1. Tap **+ Add expense**.
2. Choose the date and category: seeds or bulbs, fertilizer, pesticide, utilities, labour, packaging, transport or equipment.
3. Add a short description and the amount, then save.

**This month by category** shows where the money went.

---

## 14. Reports

Charts and tables for the farm's business:

- Sales per day
- Sales by flower
- Sales by city
- Top buyers

Two buttons at the top:

- **Print:** a clean, printable report (or save it as a PDF from the print window).
- **Export CSV:** a file you can open in Excel or Google Sheets.

> The operating result shown is an **estimate** (sales minus recorded expenses). It is not an audited profit.

---

## 15. Decent Work (SDG 8.3)

This page shows how the farm's own records support **UN SDG Target 8.3**: decent jobs, productive work, and the formalization and growth of small businesses, including access to finance.

**Decent work records**

- **Attendance completeness:** how many expected check-in and check-out pairs were recorded in the last 30 days.
- **Day-labour wages paid:** how many day-labour entries are paid, and how much is still owed.
- **Workers with a written record:** employees and day labourers with role, wage and dates on record.

**Enterprise growth**

- **Sales:** the last 30 days compared with the 30 days before.
- **Credit-ready records:** a five-point checklist a bank or lender would look for:
  1. Sales records for 30 days or more
  2. Expenses recorded by category
  3. Buyer dues tracked
  4. Worker attendance and wages recorded
  5. Stock and waste recorded

Tap **View business record pack** to see a summary a lender could read.

> Recording workers does not by itself prove decent work. Farms must still follow lawful employment practices and pay on time.

---

## 16. Activity log

Every change, with the time and the role that made it, for example *Checked in Rahim Uddin (ID card)* or *Payment recorded*. The latest 200 actions are kept.

---

## 17. Settings: language, theme and data

- **Language:** tap **বাংলা** or **English** in the top bar. Flower names, menus and buttons all change. Numbers change to Bangla digits (১, ২, ৩). IDs printed on cards, such as E101 and ORD-1058, stay as they are.
- **Light and dark mode:** tap the sun or moon button. **Auto** follows your phone's setting.
- **Reduce Motion:** if your phone has Reduce Motion turned on, BloomTracker turns off its animations.
- **Reset demo data:** at the bottom of the menu. This deletes everything you entered and brings back the original sample data. It cannot be undone.

**Where your data lives:** only in this browser on this device. Clearing the browser's website data, or using a private window, removes it. Another phone or computer will not see your entries.

---

## 17A. AI assistant (Gemini)

BloomTracker has AI help built in. It reads only a short summary of your own records, and only what your role is allowed to see. **AI never saves anything by itself.** Every record it suggests opens for you to check first.

### Ask BloomTracker

Tap **Ask AI** (the sparkle button) at the top.

When the panel opens you see:

- **AI snapshot:** four stat cards the AI picks from your records for your role today, for example the biggest overdue due, a flower's waste rate, a low supply or late arrivals. A coloured edge shows green (good), yellow (watch) or red (act now). Tap a card to ask the AI about it. The cards are made once a day and saved on the device, so they use only one AI use. Tap **Refresh** to make new ones. The same cards can be shown on the dashboard under **Morning briefing**.
- **Suggested for you:** questions built from your own data on the phone, such as the flower with the most waste or the most overdue buyer. These cost nothing until you tap one.
- **Paper to records** and **Speak** shortcuts.

After each answer, the AI suggests two or three **follow-up questions** to tap, and **Copy** copies the answer.

- **Ask questions** in English or Bangla, for example *"Which buyers owe the most and are overdue?"* or *"আজ কে কে দেরিতে এসেছে?"*
- **Tell it what to record**, for example *"Record 250 gerbera, grade B, at Jashore Farm B, 6 damaged"*. A card appears. Tap **Review and save**, and the normal form opens already filled in. It works the same way for expenses, day labourers, orders, payments, and check in or out.
- **Speak** with the microphone button instead of typing (Chrome, Edge and Safari).
- Tap **+** for a new chat.

### Paper to records

Many farms still write in a notebook. Tap the **camera** button in the assistant and photograph the page: a harvest sheet, a wage slip, an expense receipt or an attendance register, handwritten or printed, in Bangla or English.

The AI lists every record it can read. Untick anything wrong, or tap **Edit** to fix a row, then tap **Add selected records**. Rows it cannot read clearly are marked, and amounts are never guessed. **Undo** is available right after adding.

### AI on the pages

| Page | AI feature |
|---|---|
| Dashboard | **Morning briefing:** what matters most today, and the next steps |
| Reports | **AI insights:** price trends, waste, seasonal planning, buyer risk and costs |
| Payments and Dues | **Payment reminder:** a polite message for a buyer who owes money. Copy it, or send it with **WhatsApp**. |
| Decent Work (SDG 8.3) | **Lender summary:** a plain summary of your records for a bank or microfinance officer. Copy or print it. |

### Usage limit

The AI uses Google Gemini's free tier, so it has a daily limit.

- The app shows **AI uses left today**. The count resets at midnight (Bangladesh time).
- Each chat message or write-up uses 1, an insights report uses 2, and a photo uses 4.
- Briefings and insights are saved for the day, so opening them again costs nothing. Tap **Refresh** for a new one.
- If you see *"The AI is busy"*, wait a minute. If you see *"limit"*, try again tomorrow. Everything else in BloomTracker keeps working without AI.

> AI can make mistakes. Always check numbers before you save or send anything.

---

## 18. A typical day on the farm

| Time | Who | What to do in BloomTracker |
|---|---|---|
| 6:45 AM | Supervisor or wall tablet | **Scan ID cards**, or let workers scan at the **Attendance signage** tablet, as they arrive. Late arrivals after 7:15 are marked automatically. |
| Morning | Staff | **+ Add day labourer** for any daily workers. |
| After picking | Farmer or staff | **+ Record harvest** for each flower, grade and damaged count. |
| Midday | Manager | Check the **Dashboard** alerts. **+ New order** for calls from buyers. |
| Afternoon | Manager | **Dispatch** orders as vehicles leave. **+ Add expense** for anything bought. |
| Evening | Manager | **Mark delivered**, **Record payment** for money received, **Pay now** for day labour. |
| End of day | Supervisor | Scan cards again in **Auto** mode to check everyone out. |
| Morning | Manager | Tap **Get briefing** on the dashboard. |
| End of month | Admin | **Reports → Print** or **Export CSV**. Review **Decent Work (SDG 8.3)**. |

---

## 19. Troubleshooting

| Problem | What to try |
|---|---|
| The page looks old after an update | Pull down to reload. If it still looks old, close the tab and open the site again. |
| The camera view is black | Check that the lens is not covered and that the room has light. Tap the switch-camera button. Then check that camera access is allowed for this site in your browser settings. |
| "Camera permission is blocked" | **iPhone:** Settings → Safari → Camera → Allow. **Android Chrome:** tap the icon to the left of the address, then Permissions → Camera → Allow. Reopen the scanner. |
| A card will not scan | Hold it flat, fill most of the frame, and avoid glare from the lamination. Or type the ID by hand under **No camera? Try a sample scan**. |
| My entries disappeared | Data is stored per browser and per device. A private window, clearing website data, or a different phone starts fresh. |
| I made a mistake | Tap **Undo** on the message that appears right after the change. |
| AI says it is busy or the limit is reached | Wait a minute, or try tomorrow. Everything else works without AI. |
| The menu covers the page on a phone | Tap outside the menu, on the darkened area, to close it. |

---

## 20. Glossary

| Word | Meaning |
|---|---|
| **Grade A / B / C** | Flower quality. A is best. |
| **Reserved** | Stock held for pending or dispatched orders. It is not available to sell again. |
| **Due** | Money a buyer still owes on an order. |
| **Overdue** | A due that has passed its due date. |
| **Day labourer** | A temporary worker paid by the day. |
| **Stock adjustment** | A manual correction to flower stock, such as wastage. |
| **SDG 8.3** | UN Sustainable Development Goal Target 8.3: decent jobs and the growth of small businesses. |
| **CSV** | A simple table file that opens in Excel or Google Sheets. |

---

*BloomTracker by Team Brookie, BRAC University. Questions or ideas? Open an issue on this repository.*
