@echo off
set PATH=%PATH%;C:\Program Files\Git\bin;C:\Program Files\Git\cmd
cd /d c:\Users\ricka\Math-It
git add .
git commit -m "Initial commit - Math-It math game for kids"
git branch -M main
git remote add origin https://github.com/rickadipa/Math-it.git
git push -u origin main
pause
