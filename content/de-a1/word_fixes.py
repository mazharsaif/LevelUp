"""Word cards corrected after learner feedback. build_de_units.apply() calls fix() at its end, after the words are placed.
The key is the German text from the book source. Word ids do not change, so learner progress stays."""

FIXES: dict[str, dict] = {
    # feedback 11-29 (taha): the card showed "lieb- (lieb, liebe, lieber)"; learners use liebe / lieber, by the person
    "lieb- (lieb, liebe, lieber)": {
        "de": "liebe / lieber",
        "en": "dear (before a name); kind, nice",
        "hint": "LEE-be · LEE-buh",
        "hintHi": "ली-बे · ली-बअ",
        "forms": "liebe (for a woman) · lieber (for a man) · lieb (base word, sounds like LEEP)",
        "notes": ["Say \"Liebe\" to a woman and \"Lieber\" to a man: Liebe Anna, lieber Tom. Use them to open a friendly letter.",
                  "The base word \"lieb\" means kind or nice. It sounds like LEEP, because a b at the end of a word sounds like p."],
        "say": "liebe, lieber",
    },
    # feedback 11-29 (taha): teach the goodbye phrase first; the noun comes as a note
    "das Wiedersehen (Auf Wiedersehen)": {
        "de": "Auf Wiedersehen",
        "en": "goodbye (polite)",
        "type": "phrase",
        "notes": ["A fixed phrase for a polite goodbye. It means \"until we see each other again\".",
                  "The noun \"das Wiedersehen\" means \"reunion\": Das Wiedersehen war schön. (The reunion was nice.)"],
        "say": "Auf Wiedersehen",
        "drop": ["g", "pl"],
    },
}

# teaching cards that talked about the old card text, by heading
NOTE_CARDS: dict[str, dict] = {
    "Why is “Auf Wiedersehen” in brackets?": {
        "h": "Auf Wiedersehen: learn it as one phrase",
        "p": "Say “Auf Wiedersehen” to say goodbye politely. Learn the whole phrase first. Later you will also meet the noun "
             "“das Wiedersehen” (the reunion), from the same words “wieder” (again) and “sehen” (see).",
    },
}


def fix(content, say) -> None:
    for w in content["words"]:
        change = FIXES.get(w["de"])
        if not change:
            continue
        for key in change.get("drop", []):
            w.pop(key, None)
        w.update({k: v for k, v in change.items() if k not in ("drop", "say")})
        w["a"] = say(change["say"])
    for item in content["path"]:
        for note in item.get("notes", []):
            for card in note.get("cards", []):
                card.update(NOTE_CARDS.get(card.get("h"), {}))
