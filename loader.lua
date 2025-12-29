-- Centrix Hub: Secure Loader
-- Environment Check & Secure Script Fetching

local KickMessage = [[
Centrix Hub: Activation Failed
-----------------------------
Your executor is not supported or compatible with our loader.
The loader requires: issexecutorclosure, request, getgenv, and loadstring.
Please use a premium or high-quality executor.
]]

-- 1. Compatibility Check
local function CheckCompatibility()
    local required = {"issexecutorclosure", "request", "getgenv", "loadstring"}
    for _, func in ipairs(required) do
        if not getgenv()[func] and not _G[func] then
            game.Players.LocalPlayer:Kick(KickMessage)
            return false
        end
    end
    return true
end

if not CheckCompatibility() then return end

-- 2. Configuration (User Input in UI)
local LicenseKey = "PASTE_YOUR_KEY_HERE" -- This would normally come from the Login UI TextBox
local GameID = game.PlaceId
local HWID = game:GetService("RbxAnalyticsService"):GetClientId()

-- 3. Fetch Data from Backend
-- Replace your-app.onrender.com with your actual Render URL
local API_URL = "https://your-app.onrender.com/v1/fetch?key="..LicenseKey.."&hwid="..HWID.."&gameid="..GameID

local function LoadScript()
    local request = (syn and syn.request) or (http and http.request) or http_request or (Fluxus and Fluxus.request) or request
    
    local success, response = pcall(function()
        return request({
            Url = API_URL,
            Method = "GET"
        })
    end)

    if success and response.StatusCode == 200 then
        local mainScript = response.Body
        local func, err = loadstring(mainScript)
        if func then
            task.spawn(func)
            print("Centrix Hub: Successfully Loaded.")
        else
            warn("Centrix Hub: Script Error - " .. tostring(err))
        end
    else
        local reason = response and response.Body or "Unknown Error"
        warn("Centrix Hub: Connection Failed - " .. reason)
        -- Show an error in the UI instead of just a warn
    end
end

-- This would be triggered by the "LOG IN" button in the UI we made earlier
-- For now, we simulate the call:
-- task.spawn(LoadScript)
