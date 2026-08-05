#target illustrator

/*
===============================================================================
 Exportador Pro v1.0
 Compatible: Adobe Illustrator 2025 / 2026

 Autor:
 Grafica GIF + ChatGPT

===============================================================================
*/

(function () {

    //==================================================================
    // CONFIG
    //==================================================================

    var APP_NAME = "Exportador Pro";
    var VERSION = "1.0";

    var DEFAULTS = {
        jpgQuality: 100,
        dpi: 300,
        pdfPresetES: "[Tamaño de archivo más pequeño]",
        pdfPresetEN: "[Smallest File Size]"
    };

    //==================================================================
    // HELPERS
    //==================================================================

    function ensureDocument() {

        if (app.documents.length === 0) {
            alert("No hay ningún documento abierto.");
            return false;
        }

        return true;

    }

    function getDocument() {
        return app.activeDocument;
    }

    function getDocumentName(doc) {

        var n = doc.name;

        var p = n.lastIndexOf(".");

        if (p > -1)
            n = n.substring(0, p);

        return n;

    }

    function sanitizeFilename(str) {

        return str
            .replace(/[\\\/:*?"<>|]/g, "_")
            .replace(/\s+/g, " ")
            .replace(/^\s+|\s+$/g, "");

    }

    function fileExists(fileObj) {
        return fileObj.exists;
    }

    function askDestinationFolder() {

        return Folder.selectDialog(
            "Seleccione la carpeta destino"
        );

    }

    //==================================================================
    // PARSER DE ARTBOARDS
    //==================================================================

    function parseArtboardList(text, total) {

        var result = [];
        var used = {};

        text = text.replace(/\s/g, "");

        if (text === "") {

            for (var i = 1; i <= total; i++) {
                result.push(i);
            }

            return result;

        }

        var parts = text.split(",");

        for (var p = 0; p < parts.length; p++) {

            var token = parts[p];

            if (token.indexOf("-") > -1) {

                var range = token.split("-");

                var start = parseInt(range[0], 10);
                var end = parseInt(range[1], 10);

                if (isNaN(start) || isNaN(end))
                    continue;

                if (start > end) {

                    var tmp = start;
                    start = end;
                    end = tmp;

                }

                for (var j = start; j <= end; j++) {

                    if (j < 1 || j > total)
                        continue;

                    if (!used[j]) {

                        result.push(j);
                        used[j] = true;

                    }

                }

            } else {

                var value = parseInt(token, 10);

                if (isNaN(value))
                    continue;

                if (value < 1 || value > total)
                    continue;

                if (!used[value]) {

                    result.push(value);
                    used[value] = true;

                }

            }

        }

        result.sort(function (a, b) {
            return a - b;
        });

        return result;

    }

        //==================================================================
    // UI
    //==================================================================

    function showExportDialog(doc) {

        var win = new Window("dialog", APP_NAME + " " + VERSION);

        win.orientation = "column";
        win.alignChildren = "fill";

        //----------------------------------------------------------
        // JPG
        //----------------------------------------------------------

        var jpgPanel = win.add("panel", undefined, "Exportación JPG");
        jpgPanel.orientation = "column";
        jpgPanel.alignChildren = "left";

        var qualityGroup = jpgPanel.add("group");

        qualityGroup.add("statictext", undefined, "Calidad:");

        var quality = qualityGroup.add(
            "edittext",
            undefined,
            DEFAULTS.jpgQuality
        );

        quality.characters = 5;

        //----------------------------------------------------------
        // DPI
        //----------------------------------------------------------

        var dpiGroup = jpgPanel.add("group");

        dpiGroup.add("statictext", undefined, "Resolución:");

        var dpi = dpiGroup.add(
            "dropdownlist",
            undefined,
            [
                "72",
                "150",
                "300",
                "600",
                "Personalizado..."
            ]
        );

        dpi.selection = 2;

        var customDPI = dpiGroup.add(
            "edittext",
            undefined,
            DEFAULTS.dpi
        );

        customDPI.characters = 6;
        customDPI.enabled = false;

        dpi.onChange = function () {

            customDPI.enabled =
                dpi.selection.index == 4;

        };

        //----------------------------------------------------------
        // PDF
        //----------------------------------------------------------

        var pdfPanel = win.add(
            "panel",
            undefined,
            "Exportación PDF"
        );

        pdfPanel.orientation = "column";
        pdfPanel.alignChildren = "left";

        pdfPanel.add(
            "statictext",
            undefined,
            "Artboards (ej: 1,3-5,8)"
        );

        var boards = pdfPanel.add(
            "edittext",
            undefined,
            ""
        );

        boards.characters = 35;

        //----------------------------------------------------------
        // Carpeta
        //----------------------------------------------------------

        var folderPanel = win.add(
            "panel",
            undefined,
            "Destino"
        );

        folderPanel.orientation = "row";

        var folderText = folderPanel.add(
            "edittext",
            undefined,
            ""
        );

        folderText.characters = 40;
        folderText.enabled = false;

        var folderButton = folderPanel.add(
            "button",
            undefined,
            "Elegir..."
        );

        var selectedFolder = null;

        folderButton.onClick = function () {

            var f = askDestinationFolder();

            if (f == null)
                return;

            selectedFolder = f;
            folderText.text = f.fsName;

        };

        //----------------------------------------------------------
        // Botones
        //----------------------------------------------------------

        var buttons = win.add("group");

        buttons.alignment = "right";

        var cancel = buttons.add(
            "button",
            undefined,
            "Cancelar"
        );

        var ok = buttons.add(
            "button",
            undefined,
            "Exportar"
        );

        cancel.onClick = function () {
            win.close();
        };

        ok.onClick = function () {

            if (selectedFolder == null) {

                alert(
                    "Debe seleccionar una carpeta."
                );

                return;

            }

            var dpiValue;

            if (dpi.selection.index == 4)
                dpiValue = parseInt(customDPI.text,10);
            else
                dpiValue = parseInt(dpi.selection.text,10);

            win.result = {

                folder: selectedFolder,

                jpgQuality:
                    parseInt(quality.text,10),

                dpi: dpiValue,

                pdfBoards:
                    boards.text

            };

            win.close(1);

        };

        if (win.show() != 1)
            return null;

        return win.result;

    }

    //==================================================================
    // TEST
    //==================================================================

  if (!ensureDocument())
    return;

var doc = getDocument();

var settings = showExportDialog(doc);

if (settings == null)
    return;

$.writeln(settings.folder.fsName);
$.writeln(settings.jpgQuality);
$.writeln(settings.dpi);
$.writeln(settings.pdfBoards);
