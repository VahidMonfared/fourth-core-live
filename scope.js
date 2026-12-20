/* Browser capability boundary. Test before case extraction or intent routing.
   The demo can inspect its public cohorts. It cannot run a user-supplied
   analysis, load another dataset or produce external workflow artifacts. */
((scope) => {
  "use strict";

  function unsupported(question) {
    if (typeof question !== "string") return true;
    const q = question.normalize("NFKC").toLowerCase().replace(/ي/g,"ی").replace(/ك/g,"ک")
      .replace(/[\u200c\u200d\u200e\u200f]/g," ").replace(/\s+/g," ").trim();
    if (!q) return true;

    // A question asking for provenance of a study file is different from a
    // command to open, transform, or write a file on the researcher's machine.
    const provenance = /\b(where (can|could|do|did|was|is|are)|which (archive|repository|version|article|paper)|doi|cite|citation|license|provenance|who (collected|created|published|provided)|source of)\b|از کجا|منبع|ارجاع|کدام نسخه/.test(q);
    const fileVerb = /\b(upload|import|open|read in|load|parse|process|convert|transform|extract|download|analy[sz]e|save|store|export|write|place|generate|create|overwrite|copy|move|send|attach|run|execute|apply|ingest|mount|connect|fetch|integrate)\b|بارگذاری|آپلود|تبدیل کن|ذخیره کن|پردازش کن|باز کن|بخون|بخوان/.test(q);
    const resource = /\b(files?|directories|directory|folders?|paths?|bucket|spreadsheet|workbook|attachment|slides?|scans?|whole[- ]slide|pipeline|zip archive|database|dataframe|anndata|seurat object|count matrix|expression matrix|fastq|tiff?s?|ome[-. ]tiff?|csv|tsv|xlsx?|h5ad|hdf5|parquet|geojson|output artifacts?)\b|فایل|پوشه|اسلاید|مسیر ذخیره|ضمیمه|پیوست/.test(q);
    const personal = /\b(my|mine|our own|your own|our lab['’]?s|uploaded|attached|provided below|i collected|i supplied|i sent|i measured|newly collected|a different|custom|another|an additional|third|private|unseen)\b.{0,55}\b(data(?:set|base)?s?|samples?|tissues?|specimens?|slides?|cohorts?|images?|cells?|patients?|biops(?:y|ies)|files?|scans?|matrix|table|atlas|hospital|clinic|experiment|observations?)\b|\b(data(?:set)?|images?|tissue|slides?|samples?|files?)\s+(?:i|we) (?:attached|uploaded|provided|collected|supplied)\b|(?:فایل|نمونه|داده|عکس|تصویر|بافت|بیمار|کوهورت|مجموعه داده)(?: ها[ییم]*)?(?: ی)? (?:من|خودم|ما|شخصی|خصوصی|جدید|پیوست|دیگر)|دیتاست(?:ی)? (?:دیگر|من|خودم|جدید)/.test(q);
    if (personal) return true;
    if (/\b(?:https?|file|s3|gs|ftp):\/\/|(?:^|\s|["'(])(?:[a-z]:[\\/]|\\\\|\.{0,2}\/[a-z_~]|~\/)|\{[\w.-]*(?:path|file|dir|folder|csv|image|input|output)[\w.-]*\}/.test(q)) return true;
    if (!provenance && (/\.(?:tiff?|svs|ndpi|mrxs|png|jpe?g|bmp|h5ad|h5|hdf5|rds|zarr|mtx|fastq|bam|npy|npz|csv|tsv|xlsx?|zip|gz|parquet|txt|pdf|jsonl?)\b/.test(q) || (resource && fileVerb))) return true;

    // Explicit image-processing workflows and unsupported downstream tools.
    if (/\b(segment|stitch|register|dearray|denoise|deconvolve|resegment|retrain|transcribe|preprocess|pre-process|reannotate|batch[- ]correct|fine[- ]tune)\b.{0,55}\b(cells?|nuclei|images?|slides?|scans?|markers?|data|samples?|tissue|cores?|models?|channels?|tiles?|reads?|sections?)\b/.test(q)) return true;
    if (/\b(run|perform|apply|calculate|compute|generate|create|train|fit|build|do|execute)\b.{0,65}\b(segmentation|stitching|registration|background subtraction|illumination correction|normalization|differential (gene )?expression|gene set enrichment|clustering|umap|t-sne|pca|scanpy|seurat|cellpose|deconvolution|batch correction|alignment|dimensionality reduction|survival analysis|kaplan.meier|cox regression|neural network|foundation model)\b|(?:سگمنت|قطعه بندی|خوشه بندی|همتراز|نرمال سازی).{0,35}(?:انجام بده|انجام دهید|اجرا کن)/.test(q)) return true;

    // Named cohorts and modalities outside the two evidence bundles. The
    // supported external test is the archived TONIC transfer, not new intake.
    if (/\b(tcga(?:-[\w]+)?|gse\d+|gtex|metabric|cptac|uk biobank|seer|mimic(?:-i+|-iv)?|brca|lusc|luad|xenium|visium|merfish|cosmx|curio|atlasxomics|dlpfc|hest(?:-1k)?|panuke|camelyon\w*|imagenet|mnist|cifar\w*)\b/.test(q) && !provenance) return true;
    const otherTissue = /\b(lung|kidney|renal|brain|liver|hepatocellular|ovarian|ovary|prostate|pancreatic|pancreas|melanoma|skin|gastric|glioma|glioblastoma|lymphoma|sarcoma|mouse|murine|zebrafish|rat)\b|ریه|پروستات|موش|کبد|مغز|تخمدان/.test(q);
    if (otherTissue && !provenance && /\b(data|dataset|patients?|tumou?rs?|tissue|cancer|cells?|cohort|samples?|compare|contrast|against|versus|vs|transfer|validate|tested|run|replicat\w*)\b|سرطان|نمونه|مقایسه|داده|سلول/.test(q)) return true;
    if (/\b(?:load|fetch|run on|analy[sz]e|import|process|add|upload|use)\s+(?:a |the )?(?:new|different|separate|other|third|independent|additional|private|custom|local)\s+(?:patient|cohort|dataset|sample|specimen|data|image|study)\b/.test(q)) return true;
    return false;
  }

  scope.FourthScope=Object.freeze({unsupported});
})(globalThis);
