# Ralitsa Geroeva — UX/UI Portfolio

Експорт на публикувана версия 59 (02.12.2026).
Проектът е статичен HTML, CSS и JavaScript, без нужда от npm, React или build-команда.
Съдържанието на dist/ е оригиналният код на портфолиото и неговите ресурси.

## Стартиране във VS Code

1. Разархивирай ZIP файла.
2. В VS Code избери File → Open Folder и отвори папката Ralitsa-Geroeva-Portfolio.
3. Инсталирай разширението Live Server (Ritwick Dey), ако още го нямаш.
4. Отвори dist/index.html и натисни десен бутон → Open with Live Server.
5. Началната страница автоматично зарежда studio.html. Можеш да отвориш и dist/studio.html директно с Live Server.

Алтернативно, ако имаш Python 3, стартирай в терминала на VS Code:
    python3 -m http.server 8000 --directory dist

Отвори http://localhost:8000/

## Структура

- dist/index.html — case studies, About и общо маршрутизиране.
- dist/studio.html — homepage, project showcases и анимации.
- dist/assets/ — mockups, изображения, локални шрифтове, CSS, JS, PDF и други ресурси.
- dist/assets/ux-case.css и ux-case.js — оформлението и поведението на UXReport case study.
- dist/assets/portfolio-header.css — общ header.
- dist/assets/solid-cursor.js — custom cursor.

Част от CSS и JavaScript е директно в HTML файловете.
За хостинг публикувай съдържанието на dist/ като корен на сайта.
Папката съдържа всички файлове на публикуваната версия, без Git метаданни и конфигурацията на стария доставчик на хостинг.
