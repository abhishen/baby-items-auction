# Baby items auction

A baby shower game for one big screen and any number of guest phones. Teams start with play money, call out bids on pictures of baby items, and see the retail price unveiled after each lot. Item value plus leftover money wins.

- **Host** (`host.html`): set up teams, guests and lots, then run the auction. Show this page on the TV or projector.
- **Guest** (`guest.html`): scan the QR code and pick a team. The phone shows the lot, the current bid, your team's money and the unveiled price. Guests cannot bid or change anything from the phone.

The site is plain HTML and JavaScript. There is no build step and no server to run.

## Put it on GitHub Pages

1. Create a new public repository on GitHub, for example `baby-items-auction`.
2. Select **uploading an existing file**, choose all of these files, and commit them. There are no folders to upload.
3. In the repository, open **Settings > Pages**. Under **Source**, choose **Deploy from a branch**, then `main` and `/ (root)`.
4. After a minute or two the game is at `https://YOUR-NAME.github.io/baby-items-auction/`.

On a free GitHub plan the repository must be public for Pages to work.

## Run it on your computer

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000>. Opening the files directly does not work, because the page has to load `items.json`. Phones cannot follow a `localhost` address, so test them on the hosted site.

## Host a game

1. Open the site and choose **Host a game**.
2. Set the teams, money, lots and practice rounds.
3. Select **Start the auction**. Guests scan the QR code.
4. Tap the team that called a bid, then set the amount.
5. Press the red button for "Going once", "Going twice", "Sold!" and then **Unveil the price**.

| Key | Action |
| --- | --- |
| Digits | Type the bid for the leading team |
| Up, Down | Change the bid by $1 |
| Enter or Space | Press the red button |
| Backspace | Undo |

Set up and host from the same browser. The setup, the game and the join code are saved there. Keep only one host tab open.

## Change the items

Items live in `items.json`, and each `img` value is the name of a picture file beside it. You can edit those files, or use the host page:

1. Add or edit items under **Lots**.
2. Select **Download items.json**. Pictures you added are included in the file.
3. Replace `items.json` in the repository with it.

Without step 3, your changes stay in that one browser.

## Update prices

A public web page cannot search stores by itself without exposing an API key. The repository does it instead, on request:

1. In **Settings > Secrets and variables > Actions**, add a secret named `ANTHROPIC_API_KEY` with a key from the Claude Console.
2. Select **Add file > Create new file**. Type `.github/workflows/update-prices.yml` as the name, paste the contents of `update-prices.yml`, and commit.
3. Open **Actions > Update prices > Run workflow**.

The workflow searches for each item, updates `items.json` and lists every change in the run summary. It keeps the old price when it finds nothing or when the new price looks like a different pack size. API usage is billed to your key.

An item you edited in the host page keeps your edit. To use the new price, open the item and select **Undo my changes**.

## Good to know

- Phones find the host through the free [PeerJS](https://peerjs.com) cloud service, then receive the game directly from the host's browser. Both need internet access. If the service is down, the host screen still works without phones.
- Some guest networks block direct connections. Try a phone on the party Wi-Fi before the day.
- Prices are not sent to phones before the unveil. They are still in `items.json`, which anyone can open on a public site.
- Guest names stay in the host's browser. Team names are shown on the phones.
- Product pictures and brand names belong to their owners.

`peerjs.min.js` is PeerJS 1.5.5 and `qrcode.js` is qrcode-generator 2.0.4, both under the MIT license.
