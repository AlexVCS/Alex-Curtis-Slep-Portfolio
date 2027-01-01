# Alex Curtis-Slep Portfolio

Learn about my work as a developer and see what I've created!

## Table of Contents
* [Screenshots](#screenshots)
* [Setup](#setup)
* [Technologies](#technologies)

### Screenshots

This is the homepage:

<p align="center">
    <img alt="Portfolio homepage screenshot" src="images/portfolio-homepage.png" />
</p>

### Setup

If you'd like to run this project on your local machine, a terminal and editor (I use VS Code) of your choice would make things easier.

1. Click the green code button:

<p align="center">
    <img alt="GitHub screenshot showing where to click the green code button" src="images/portfolio-repo.png">
</p>

2. From there, click the button to the right of the URL under HTTPS. This will copy the URL of the repository.

3. Then open your terminal or command line. If you haven't used the command line before [learn how to here](https://www.theodinproject.com/lessons/foundations-command-line-basics).

4. If you've got a folder where you keep projects, change directories into that folder. After that type this command:

    ```git clone https://github.com/AlexVCS/Alex-Curtis-Slep-Portfolio.git```

    This clones the repository to your local machine. It has a root directory called `Alex-Curtis-Slep-Portfolio` to store all the files.

5. Change directories into that folder:

    ```cd Alex-Curtis-Slep-Portfolio```

    After that you can open the project in your text editor of choice. I use Visual Studio Code and launch it from the command line. [Learn how here](https://code.visualstudio.com/docs/setup/mac).

6. Run a static server from the project directory. For example, with Python 3 installed, run

    ```sh
    python3 -m http.server 4173 --bind 127.0.0.1
    ```

    Open the [portfolio](http://127.0.0.1:4173/) or [links page](http://127.0.0.1:4173/links.html). Press Ctrl+C in the terminal to stop the server.

### Technologies

The two pages use HTML and CSS directly, with plain JavaScript for copying the email address and registering WebMCP tools. No package install or build step is needed. The browser handles scrolling, including the fixed navigation offset and reduced motion preference.

The site follows Google Chrome's [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance):

- The portfolio follows the visitor's light or dark setting. Its colors are custom properties at the top of [main.css](assets/css/main.css).
- Text sizes use `rem` and `em`, so the browser's text size setting applies.
- Logos with dark parts have a copy for dark mode, such as `react-dark.svg`. `index.html` picks it with `<picture>`.
- Photos and screenshots have smaller copies in `images/` with the width in the file name, such as `headshot-400.webp`. When you replace an image, replace those copies too.
- [_headers](_headers) sets the security headers on Netlify. Its content security policy only allows files from this site, so add any outside script, style, font or image source there.

Other details:

- The layout adapts [Miniport by HTML5 UP](https://html5up.net/miniport) under [CC BY 3.0](LICENSE.txt).
- The site serves Open Sans and Karla locally. The two small icon fonts contain only the glyphs used from Font Awesome Free 6.7.2. See [font licenses](assets/fonts/).
- The portfolio loads the [local WebMCP polyfill](assets/js/webmcp-polyfill.js) only in supported secure contexts that lack the native API. Its [Apache 2.0 license](assets/js/webmcp-polyfill.LICENSE.txt) is included.
