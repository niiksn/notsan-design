/* Inhaltsverzeichnis der Website – liest die Startseite (start.js) und, bei der NotSan Library, auch LippOS.
   Neue Seite verlinken: beim Thema "seite": "dateiname.html" ergänzen (oder tools/neue-seite.mjs --gruppe … nutzen).
   WICHTIG: Zwischen "window.NSL_INHALTE =" und dem abschließenden ";" muss gültiges JSON stehen
   (doppelte Anführungszeichen, keine Kommentare, kein Komma nach dem letzten Eintrag).
   Aufbau: bereiche[] → entweder gruppen[] (mit themen[]) oder jahre[] (mit themen[]); werkzeuge[] erscheinen im Fuß. */
window.NSL_INHALTE = {
  "version": 1,
  "bereiche": [
    {
      "id": "inhalte",
      "label": "Inhalte",
      "gruppen": [
        {
          "id": "anatomie",
          "label": "Anatomie & Physiologie",
          "themen": [
            {
              "titel": "Beispielthema",
              "seite": "beispielthema.html"
            }
          ]
        },
        {
          "id": "patho",
          "label": "Pathophysiologie",
          "themen": []
        },
        {
          "id": "medikamente",
          "label": "Medikamente",
          "themen": [
            {
              "titel": "Beispielmedikament",
              "seite": "beispielmedikament.html"
            }
          ]
        }
      ]
    }
  ],
  "werkzeuge": []
}
;
