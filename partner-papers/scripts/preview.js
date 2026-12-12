// Renders PDF pages to PNG with macOS PDFKit: osascript -l JavaScript preview.js <file.pdf> <out-prefix> [1,2,3]
ObjC.import('PDFKit'); ObjC.import('AppKit');
function run(argv) {
  var d = $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(argv[0]));
  var out = [], n = d.pageCount;
  var pages = argv[2] ? argv[2].split(',').map(Number) : [1];
  pages.forEach(function (p) {
    if (p > n) return;
    var pg = d.pageAtIndex(p - 1);
    var img = pg.thumbnailOfSizeForBox($.NSMakeSize(900, 1273), $.kPDFDisplayBoxMediaBox);
    var rep = $.NSBitmapImageRep.imageRepWithData(img.TIFFRepresentation);
    var png = rep.representationUsingTypeProperties($.NSBitmapImageFileTypePNG, $({}));
    var f = argv[1] + '-p' + p + '.png'; png.writeToFileAtomically(f, true); out.push(f);
  });
  return 'pages ' + n + ': ' + out.join(' ');
}
