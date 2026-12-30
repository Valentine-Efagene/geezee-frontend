import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { PHOTO, seedProduct, signInAsOwner } from "../support/world";

const captions = (page: Page) =>
  page.getByLabel(/^Photo \d description/).evaluateAll((fields) => fields.map((f) => (f as HTMLTextAreaElement).value));

/** A second of real video, so the test can press play. */
async function recordVideo(page: Page) {
  const base64 = await page.evaluate(async () => {
    const canvas = Object.assign(document.createElement("canvas"), { width: 64, height: 64 });
    const paint = canvas.getContext("2d")!;
    const recorder = new MediaRecorder(canvas.captureStream(20), { mimeType: "video/webm" });
    const parts: Blob[] = [];
    recorder.ondataavailable = (e) => parts.push(e.data);
    const done = new Promise((resolve) => (recorder.onstop = resolve));
    recorder.start();
    for (let i = 0; i < 20; i++) {
      paint.fillStyle = i % 2 ? "#000" : "#fff";
      paint.fillRect(0, 0, 64, 64);
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    recorder.stop();
    await done;
    const bytes = new Uint8Array(await new Blob(parts).arrayBuffer());
    return btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""));
  });
  return Buffer.from(base64, "base64");
}

uatJourney(
  {
    folder: __dirname,
    title: "Product photos and video",
    purpose: "The owner adds several photos, chooses the cover and the order, and shoppers can look through them, zoom in and play a video.",
  },
  [
    {
      actor: "Setup",
      title: "Put one wig in the shop without photos",
      run: () => seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 5 }] }),
    },
    {
      actor: "Owner",
      title: "Uploads three photos at once",
      run: async ({ page }) => {
        await signInAsOwner(page);
        await page.goto("/admin/catalog");
        await page.getByRole("link", { name: /Amber Wave|Edit/ }).first().click();
        await page.getByLabel("Choose photos").setInputFiles(["one", "two", "three"].map((name) => ({ ...PHOTO, name: `${name}.png` })));
        await expect(page.getByLabel(/^Photo \d description/)).toHaveCount(3);
      },
    },
    {
      actor: "Owner",
      title: "Describes each photo, for shoppers who cannot see them",
      run: async ({ page }) => {
        for (const [i, text] of ["Front", "Side", "Back"].entries()) {
          const saved = page.waitForResponse((r) => r.request().method() === "PATCH" && r.url().includes("/media/"));
          await page.getByLabel(`Photo ${i + 1} description`).fill(text);
          await page.getByLabel(`Photo ${i + 1} description`).blur();
          expect((await saved).ok()).toBe(true);
        }
        await expect.poll(() => captions(page)).toEqual(["Front", "Side", "Back"]);
      },
    },
    {
      actor: "Owner",
      title: "Moves one down, makes the back view the cover, and removes the side view",
      run: async ({ page }) => {
        await page.getByRole("button", { name: "Down" }).first().click();
        await expect.poll(() => captions(page)).toEqual(["Side", "Front", "Back"]);
        await page.getByRole("button", { name: "Set as cover" }).last().click();
        await expect.poll(async () => (await captions(page))[0]).toBe("Back");
        await expect(page.getByRole("button", { name: "Set as cover" }).first()).toBeEnabled();
        const side = page.getByRole("listitem").filter({ has: page.getByText("Side", { exact: true }) }).filter({ has: page.getByRole("button", { name: "Remove" }) });
        await side.getByRole("button", { name: "Remove" }).click();
        await expect.poll(async () => (await captions(page)).sort()).toEqual(["Back", "Front"]);
      },
    },
    {
      actor: "Owner",
      title: "Still sees that order after reloading",
      run: async ({ page }) => {
        await page.reload();
        await expect(page.getByLabel(/^Photo \d description/)).toHaveCount(2);
        expect(await captions(page)).toEqual(["Back", "Front"]);
      },
    },
    {
      actor: "Shopper",
      title: "Looks through both photos on the product page",
      run: async ({ newVisitor }) => {
        const page = await newVisitor();
        await page.goto("/products/amber-wave");
        await expect(page.getByRole("img", { name: "Back" })).toBeVisible();
        await page.getByRole("button", { name: "Next photo" }).click();
        await expect(page.getByRole("img", { name: "Front" })).toBeVisible();
        await page.getByRole("button", { name: "Previous photo" }).click();
        await expect(page.getByRole("img", { name: "Back" })).toBeVisible();
        await page.getByRole("button", { name: "Show photo 2" }).click();
        await expect(page.getByRole("img", { name: "Front" })).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Opens a photo full size, zooms in, and closes it with Escape",
      run: async ({ newVisitor }) => {
        const page = await newVisitor();
        await page.goto("/products/amber-wave");
        const open = page.getByRole("button", { name: "View larger photo" });
        await open.click();
        const viewer = page.getByRole("dialog", { name: /Amber Wave · 1 of 2/ });
        const before = (await viewer.getByRole("img", { name: "Back" }).boundingBox())!.width;
        await viewer.getByRole("button", { name: "Zoom in" }).click();
        await expect.poll(async () => (await viewer.getByRole("img", { name: "Back" }).boundingBox())!.width).toBeGreaterThan(before * 2);
        await viewer.getByRole("button", { name: "Next photo" }).click();
        await expect(page.getByRole("dialog").getByRole("img", { name: "Front" })).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(page.getByRole("dialog")).toHaveCount(0);
        await expect(open).toBeFocused();
      },
    },
    {
      actor: "Owner",
      title: "Adds a video",
      run: async ({ page }) => {
        await page.getByLabel("Choose photos").setInputFiles({ name: "turn.webm", mimeType: "video/webm", buffer: await recordVideo(page) });
        await expect(page.getByRole("list", { name: "Videos" }).getByRole("listitem")).toHaveCount(1);
        expect(await captions(page)).toEqual(["Back", "Front"]);
      },
    },
    {
      actor: "Shopper",
      title: "Plays the video in the gallery",
      run: async ({ newVisitor }) => {
        const page = await newVisitor();
        await page.goto("/products/amber-wave");
        await page.getByRole("button", { name: "Play video 1" }).click();
        const video = page.getByLabel("Video of Amber Wave", { exact: true });
        await expect(video).toHaveAttribute("controls", "");
        await video.evaluate((el: HTMLVideoElement) => { el.muted = true; return el.play(); });
        await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(0);
      },
    },
  ],
);
