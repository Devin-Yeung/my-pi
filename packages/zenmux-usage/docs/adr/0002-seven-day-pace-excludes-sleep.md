# 7-day Expected Usage excludes daily sleep

7-day Expected Usage advances only during local waking hours (default 00:00–08:00 excluded as sleep). An 8-hour nightly block cannot spend quota, so calendar-linear pace would falsely mark overnight as “falling behind.” The 5-hour window stays calendar-linear because it is too short for a sleep adjustment to help.
