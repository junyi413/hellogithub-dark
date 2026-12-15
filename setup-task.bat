@echo off
REM ============================================================
REM setup-task.bat — Windows 一键注册定时同步（任务计划程序）
REM 用法：双击运行（建议右键"以管理员身份运行"）
REM 默认每 10 分钟同步一次，可修改下方 /mo 参数
REM ============================================================
setlocal

set "DIR=%~dp0"
set "TASKNAME=HelloGitHub-Clone-Sync"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] 未检测到 Node.js，请先安装 Node.js 18+
  pause
  exit /b 1
)

REM 先删除同名旧任务（忽略报错），再创建新任务
schtasks /delete /tn "%TASKNAME%" /f >nul 2>&1

schtasks /create ^
  /tn "%TASKNAME%" ^
  /tr "cmd /c \"cd /d \"%DIR%\" && node \"%DIR%sync.js\" --quiet >> \"%DIR%sync.log\" 2>&1\"" ^
  /sc minute ^
  /mo 10 ^
  /f

if errorlevel 1 (
  echo [ERROR] 注册失败，请尝试以管理员身份运行
) else (
  echo [OK] 已注册定时任务：每 10 分钟自动同步一次
  echo 查看任务：schtasks /query /tn "%TASKNAME%"
  echo 取消任务：schtasks /delete /tn "%TASKNAME%" /f
  echo 日志文件：%DIR%sync.log
)
pause
