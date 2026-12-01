"""Default academic parent-child relationships for NaryTree."""


DEFAULT_PARENT_CHILD_RULES = {
    "university": {"college", "faculty", "school", "department"},
    "college": {"faculty", "school", "department"},
    "faculty": {"college", "school", "department"},
    "school": {"department"},
    "department": {"programme"},
    "programme": {"level"},
    "level": {"semester"},
    "semester": {"course"},
    "course": set(),
}
