# Ralitsa Geroeva — UX/UI Portfolio

Експорт на публикувана версия 59 (02.12.2026).
Проектът е статичен HTML, CSS и JavaScript, без нужда от npm, React или build-команда.
Съдържанието на dist/ е оригиналният код на портфолиото и неговите ресурси.

## Стартиране във VS Code

1. Разархивирай ZIP файла.
2. В VS Code избери File → Open Folder и отвори папката Ralitsa-Geroeva-Portfolio.
3. Инсталирай разширението Live Server (Ritwick Dey), ако още го нямаш.
4. Отвори dist/index.html и натисни десен бутон → Open with Live Server.
5. Началната страница автоматично зарежда `/projects/`. Можеш да отвориш и `dist/projects/index.html` директно с Live Server.

Алтернативно, ако имаш Python 3, стартирай в терминала на VS Code:
    python3 -m http.server 8000 --directory dist

Отвори http://localhost:8000/

## Карта на проекта

| Какво търсиш | Къде да отвориш |
| --- | --- |
| Начална страница, витрини на проектите и анимации | [projects/index.html](dist/projects/index.html). CSS е в блока `<style>` в началото, а JavaScript е в блока `<script>` в края. |
| UXReport, Dogify, Florissea и About | [index.html](dist/index.html). Във VS Code потърси съответно `id="case-ux"`, `id="case-dog"`, `id="case-flor"` или `id="about"`. |
| Стилове и интеракции на UXReport | [ux-case.css](dist/assets/css/ux-case.css) и [ux-case.js](dist/assets/js/ux-case.js). |
| Общи стилове на горната навигация | [portfolio-header.css](dist/assets/css/portfolio-header.css). |
| Персонализиран курсор | [solid-cursor.js](dist/assets/js/solid-cursor.js). |

### Изображения, шрифтове и документи

- [images/](dist/assets/images/) съдържа общите снимки и изображения за портфолиото.
- Ресурсите на всеки проект са в отделна папка за [UXReport](dist/assets/projects/uxreport/), [Dogify](dist/assets/projects/dogify/) и [Florissea](dist/assets/projects/florissea/). Във всяка папка `images/` съдържа изображения и mockups, `cases/` съдържа изображения и PDF файлове от case study, а `layers/` съдържа отделните слоеве. UXReport има и `details/` за изображения и икони към подробно представените секции.
- [fonts/](dist/assets/fonts/) съдържа локалните шрифтове и техните лицензи, а [resume/](dist/assets/resume/) съдържа файловете за CV.

### Локални адреси

При стартиран сървър на порт 8000 можеш да отвориш всяка секция директно.

- [Начална страница](http://localhost:8000/)
- [UXReport](http://localhost:8000/index.html?from=projects#case-ux)
- [Dogify](http://localhost:8000/index.html?from=projects#case-dog)
- [Florissea](http://localhost:8000/index.html?from=projects#case-flor)
- [About](http://localhost:8000/index.html?from=projects#about)

## Хостинг

За хостинг публикувай съдържанието на dist/ като корен на сайта.
Папката съдържа всички файлове на публикуваната версия, без Git метаданни и конфигурацията на стария доставчик на хостинг.
