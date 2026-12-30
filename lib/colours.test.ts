import assert from "node:assert/strict";
import { test } from "node:test";
import { colourText, mediaForColour, optionInColour, rowColours } from "./colours.ts";

const photo = (id: string, colour: string | null, kind = "image") => ({ id, colour, kind });
const ids = (list: { id: string }[]) => list.map((m) => m.id).join();

test("a colour shows its own photos, then shared ones, and never an empty gallery", () => {
  const media = [photo("shared", null), photo("black", "Black"), photo("brown", "Brown"), photo("film", "Brown", "video")];
  assert.equal(ids(mediaForColour(media, "Black")), "black,shared");
  assert.equal(ids(mediaForColour(media, "Brown")), "brown,film,shared");
  assert.equal(ids(mediaForColour(media.slice(1), "Grey")), "black,brown,film");
});

test("changing colour keeps the length when it is in stock", () => {
  const option = (id: string, colour: string, length: string, stock: number, isDefault = false) => ({
    id, colour, length, density: "200%", stock, isDefault,
  });
  const options = [
    option("brown-20", "Brown", "20", 1),
    option("black-18", "Black", "18", 3, true),
    option("black-20", "Black", "20", 2),
    option("grey-20", "Grey", "20", 0),
    option("grey-14", "Grey", "14", 1),
  ];
  assert.equal(optionInColour(options, "Black", options[0])?.id, "black-20");
  assert.equal(optionInColour(options, "Black")?.id, "black-18");
  assert.equal(optionInColour(options, "Grey", options[0])?.id, "grey-14");
  assert.equal(optionInColour(options, "Red"), null);
});

test("rows without a colour count as the main one", () => {
  assert.deepEqual(rowColours("Brown", [{ colour: "Black" }, { colour: "" }, { colour: "black " }]), ["Brown", "Black"]);
  assert.deepEqual(rowColours("Brown", [{ colour: "Black" }]), ["Black"]);
  assert.deepEqual(rowColours("Brown", []), ["Brown"]);
  assert.equal(colourText({ colour: "Brown", colours: ["Brown", "Black"] }), "Brown, Black");
  assert.equal(colourText({ colour: "Brown" }), "Brown");
});
