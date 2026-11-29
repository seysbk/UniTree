from django.core.management.base import BaseCommand
from django.db import transaction

from academic.models import AcademicNode
from academic.services import create_academic_node


DEMO_UNIVERSITIES = [
    {
        "name": "Kwame Nkrumah University of Science and Technology",
        "node_type": "university",
        "children": [
            {
                "name": "College of Science",
                "node_type": "college",
                "children": [
                    {
                        "name": "School of Computing",
                        "node_type": "school",
                        "children": [
                            {
                                "name": "Department of Computer Science",
                                "node_type": "department",
                                "children": [
                                    {
                                        "name": "BSc Computer Science",
                                        "node_type": "programme",
                                        "children": [
                                            {
                                                "name": "Level 100",
                                                "node_type": "level",
                                                "children": [
                                                    {
                                                        "name": "Semester 1",
                                                        "node_type": "semester",
                                                        "children": [
                                                            {
                                                                "name": "Introduction to Computing",
                                                                "node_type": "course",
                                                                "metadata": {
                                                                    "code": "CSC 101",
                                                                    "credits": 3,
                                                                    "category": "Core",
                                                                    "description": "Foundations of computing systems and problem solving.",
                                                                },
                                                            },
                                                            {
                                                                "name": "Discrete Mathematics",
                                                                "node_type": "course",
                                                                "metadata": {
                                                                    "code": "MATH 103",
                                                                    "credits": 3,
                                                                    "category": "Core",
                                                                    "description": "Logic, sets, relations, graphs, and combinatorics.",
                                                                },
                                                            },
                                                        ],
                                                    },
                                                    {
                                                        "name": "Semester 2",
                                                        "node_type": "semester",
                                                        "children": [
                                                            {
                                                                "name": "Programming I",
                                                                "node_type": "course",
                                                                "metadata": {
                                                                    "code": "CSC 102",
                                                                    "credits": 3,
                                                                    "category": "Core",
                                                                    "description": "Structured programming, control flow, and functions.",
                                                                },
                                                            },
                                                        ],
                                                    },
                                                ],
                                            },
                                            {
                                                "name": "Level 200",
                                                "node_type": "level",
                                                "children": [
                                                    {
                                                        "name": "Semester 1",
                                                        "node_type": "semester",
                                                        "children": [
                                                            {
                                                                "name": "Data Structures and Algorithms",
                                                                "node_type": "course",
                                                                "metadata": {
                                                                    "code": "CSC 201",
                                                                    "credits": 3,
                                                                    "category": "Core",
                                                                    "description": "Lists, stacks, queues, trees, graphs, and algorithm analysis.",
                                                                },
                                                            },
                                                            {
                                                                "name": "Human-Computer Interaction",
                                                                "node_type": "course",
                                                                "metadata": {
                                                                    "code": "CSC 205",
                                                                    "credits": 2,
                                                                    "category": "Elective",
                                                                    "description": "Usability principles and interface design.",
                                                                },
                                                            },
                                                        ],
                                                    },
                                                ],
                                            },
                                        ],
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
            {
                "name": "Faculty of Business",
                "node_type": "faculty",
                "children": [
                    {
                        "name": "Department of Accounting",
                        "node_type": "department",
                        "children": [
                            {
                                "name": "BSc Accounting",
                                "node_type": "programme",
                                "children": [
                                    {
                                        "name": "Level 100",
                                        "node_type": "level",
                                        "children": [
                                            {
                                                "name": "Semester 1",
                                                "node_type": "semester",
                                                "children": [
                                                    {
                                                        "name": "Financial Accounting I",
                                                        "node_type": "course",
                                                        "metadata": {
                                                            "code": "ACC 101",
                                                            "credits": 3,
                                                            "category": "Core",
                                                            "description": "Double-entry bookkeeping and financial statements.",
                                                        },
                                                    },
                                                ],
                                            },
                                        ],
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
        ],
    },
    {
        "name": "Accra Technical University",
        "node_type": "university",
        "children": [
            {
                "name": "Department of Software Engineering",
                "node_type": "department",
                "children": [
                    {
                        "name": "HND Software Engineering",
                        "node_type": "programme",
                        "children": [
                            {
                                "name": "Level 100",
                                "node_type": "level",
                                "children": [
                                    {
                                        "name": "Semester 1",
                                        "node_type": "semester",
                                        "children": [
                                            {
                                                "name": "Web Application Development",
                                                "node_type": "course",
                                                "metadata": {
                                                    "code": "SWE 101",
                                                    "credits": 3,
                                                    "category": "Core",
                                                    "description": "HTML, CSS, JavaScript, and client-server fundamentals.",
                                                },
                                            },
                                        ],
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
        ],
    },
    {
        "name": "University of Cape Coast",
        "node_type": "university",
        "children": [
            {
                "name": "College of Agriculture and Natural Sciences",
                "node_type": "college",
                "children": [
                    {
                        "name": "School of Physical Sciences",
                        "node_type": "school",
                        "children": [
                            {
                                "name": "Department of Computer Science and Information Technology",
                                "node_type": "department",
                                "children": [
                                    {
                                        "name": "BSc Information Technology",
                                        "node_type": "programme",
                                        "children": [
                                            {
                                                "name": "Level 100",
                                                "node_type": "level",
                                                "children": [
                                                    {
                                                        "name": "Semester 1",
                                                        "node_type": "semester",
                                                        "children": [
                                                            {
                                                                "name": "Introduction to Information Technology",
                                                                "node_type": "course",
                                                                "metadata": {
                                                                    "code": "INF 101",
                                                                    "credits": 3,
                                                                    "category": "Core",
                                                                    "description": "Computer hardware, software systems, and digital literacy.",
                                                                },
                                                            },
                                                        ],
                                                    },
                                                ],
                                            },
                                            {
                                                "name": "Level 200",
                                                "node_type": "level",
                                                "children": [
                                                    {
                                                        "name": "Semester 1",
                                                        "node_type": "semester",
                                                        "children": [
                                                            {
                                                                "name": "Data Structures and Algorithms",
                                                                "node_type": "course",
                                                                "metadata": {
                                                                    "code": "CSC 201",
                                                                    "credits": 3,
                                                                    "category": "Core",
                                                                    "description": "Trees, stacks, queues, hashing, and algorithm efficiency.",
                                                                },
                                                            },
                                                        ],
                                                    },
                                                ],
                                            },
                                        ],
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
            {
                "name": "College of Humanities and Legal Studies",
                "node_type": "college",
                "children": [
                    {
                        "name": "Faculty of Social Sciences",
                        "node_type": "faculty",
                        "children": [
                            {
                                "name": "Department of Economics",
                                "node_type": "department",
                                "children": [
                                    {
                                        "name": "BA Economics",
                                        "node_type": "programme",
                                        "children": [
                                            {
                                                "name": "Level 100",
                                                "node_type": "level",
                                                "children": [
                                                    {
                                                        "name": "Semester 1",
                                                        "node_type": "semester",
                                                        "children": [
                                                            {
                                                                "name": "Principles of Microeconomics",
                                                                "node_type": "course",
                                                                "metadata": {
                                                                    "code": "ECO 101",
                                                                    "credits": 3,
                                                                    "category": "Core",
                                                                    "description": "Demand, supply, consumer choice, and market equilibrium.",
                                                                },
                                                            },
                                                        ],
                                                    },
                                                ],
                                            },
                                        ],
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
        ],
    },
]


def _seed_subtree(spec, parent=None):
    node = create_academic_node(
        spec["name"],
        spec["node_type"],
        parent=parent,
        metadata=spec.get("metadata", {}),
    )
    for child in spec.get("children", []):
        _seed_subtree(child, parent=node)


class Command(BaseCommand):
    help = "Seed sample universities with contrasting academic structures via NaryTree validation."

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Delete existing AcademicNode records before seeding.",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        if options["reset"]:
            AcademicNode.objects.all().delete()

        created = 0
        for university_spec in DEMO_UNIVERSITIES:
            exists = AcademicNode.objects.filter(
                name=university_spec["name"],
                node_type="university",
                parent__isnull=True,
            ).exists()
            if exists:
                continue
            _seed_subtree(university_spec)
            created += 1

        self.stdout.write(self.style.SUCCESS(f"Seeded {created} university tree(s)."))
