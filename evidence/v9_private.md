# Using the self-contained research workspace

Open **private.html** from the built site, or save the original HTML file locally and open it in a recent browser after disconnecting. The single file contains a copy of the published study, the trained text router, the available evidence indexes, 140 tissue fields, supporting summaries, figures and program code. The initial download is larger than a normal workspace visit. Use **Run P18** to inspect a sample, try a follow-up question, and expand **Why this tool?**. **Search evidence** retrieves the included material. Review still requires the normal manual steps.

## What stays on the device

The workspace uses the browser's transient memory for questions, the run log and reviewer actions. The application does not write this state to a database, cookies, the address bar or browser storage. Opening the public URL still contacts the site host, which can observe the normal request metadata. Saving and opening the original file locally avoids that initial visit during a demonstration. Saved pages, browser history, session restoration, extensions, translation or input services, screenshots and operating system memory management remain outside the application's control. Use only public examples. Close the tab after use.

The standalone copy has no language-model download, cloud inference, MCP connection, third-party links, export controls or attachment form. The normal file workspace is separate. The private page reproduces the local text-routing and evidence tools. It cannot run the research GPU benchmark. No clinical authentication, access-control service or specialist sign-off is implied. Every published field is present in the file, even if it is temporarily hidden during the normal review workflow. The holdout is an application rule for research replay.

## How the build works

- The builder embeds selected data as exact bytes. An in-memory loader accepts reads of named JSON resources only. Unknown paths, foreign origins, query strings, bodies and non-GET requests fail without falling back to a browser fetch. PNGs are rendered from embedded data URLs.
- The document's Content Security Policy sets `connect-src 'none'` and blocks form submission, workers and frames. Only the named inline script hashes are permitted. Inline styling is required for dynamic figures. The page removes navigation destinations outside local fragments and suppresses downloads. The policy cannot verify an adversary's replacement of the entire HTML file together with new hashes. Obtain the document from a trusted copy.
- The original cell-file checksums are verified when building and again by the study engine during use. If Web Crypto is unavailable, the model must not proceed past its existing verification step. Use an updated browser that exposes Web Crypto for locally opened files or the loopback version of the page.

## Reproduce in the source package

From the repository root with Node 22 and Python installed, run the commands below.

~~~powershell
python -B scripts/build_site.py
node tests/v9_private.js .runtime/public/private.html
~~~

The portable test checks the inline hashes, the script order, all 140 tissue checksums and all embedded figures. It runs the evidence engine in a fresh JavaScript context without a native networking function. It tests missing resources and outside origins, both direction reversals in P18, Persian count requests, a rejected request and source retrieval. This is a functional and policy test, not a formal security certification or a browser traffic capture. The private copy does not make a publicly hosted research site suitable for confidential records.
