from django.core.management.base import BaseCommand
from django.db import transaction

from academic.models import AcademicNode
from academic.services import create_academic_node


def _course(code, name, credits=3, category="Core", description=""):
    return {
        "name": name,
        "node_type": "course",
        "metadata": {
            "code": code,
            "credits": credits,
            "category": category,
            **({"description": description} if description else {}),
        },
    }


def _semesters(sem1_courses, sem2_courses):
    nodes = []
    if sem1_courses:
        nodes.append({"name": "Semester 1", "node_type": "semester", "children": sem1_courses})
    if sem2_courses:
        nodes.append({"name": "Semester 2", "node_type": "semester", "children": sem2_courses})
    return nodes


def _programme(name, levels):
    return {
        "name": name,
        "node_type": "programme",
        "children": [
            {"name": level_name, "node_type": "level", "children": _semesters(s1, s2)}
            for level_name, s1, s2 in levels
        ],
    }


DEMO_UNIVERSITIES = [
    {
        "name": "University of Ghana",
        "node_type": "university",
        "children": [
            {
                "name": "College of Basic and Applied Sciences",
                "node_type": "college",
                "children": [
                    {
                        "name": "School of Physical and Mathematical Sciences",
                        "node_type": "school",
                        "children": [
                            {
                                "name": "Department of Computer Science",
                                "node_type": "department",
                                "children": [
                                    _programme("BSc Computer Science", [
                                        ("Level 100", [
                                            _course("DCIT 101", "Introduction to Computer Science", 3, "Core", "Computing fundamentals, problem solving, and number systems."),
                                            _course("DCIT 103", "Office Productivity Tools", 3, "Core", "Word processing, spreadsheets, and presentation software."),
                                            _course("MATH 121", "Algebra and Trigonometry", 3, "Core", "Foundational algebra and trigonometry for computing."),
                                        ], [
                                            _course("DCIT 102", "Computer Hardware Fundamentals and Circuits", 3, "Core", "Digital logic, circuits, and basic hardware architecture."),
                                            _course("DCIT 104", "Programming Fundamentals", 3, "Core", "Introduction to structured programming and control flow."),
                                        ]),
                                        ("Level 200", [
                                            _course("DCIT 201", "Programming I", 3, "Core", "Object-oriented programming concepts and implementation."),
                                            _course("DCIT 203", "Digital and Logic Systems Design", 3, "Core", "Combinational and sequential logic design."),
                                            _course("DCIT 205", "Multimedia and Web Design", 3, "Core", "HTML, CSS, JavaScript, and interactive web media."),
                                        ], [
                                            _course("DCIT 204", "Data Structures and Algorithms I", 3, "Core", "Lists, stacks, queues, trees, searching, and sorting."),
                                            _course("DCIT 207", "Computer Organization and Architecture", 3, "Core", "CPU architecture, memory hierarchy, and instruction sets."),
                                            _course("DCIT 208", "Software Engineering", 3, "Core", "Software development life cycle, requirements, and testing."),
                                        ]),
                                        ("Level 300", [
                                            _course("DCIT 301", "Operating Systems", 3, "Core", "Process management, scheduling, memory, and file systems."),
                                            _course("DCIT 303", "Computer Networks", 3, "Core", "Network layers, protocols, routing, and socket communication."),
                                            _course("DCIT 305", "Database Fundamentals", 3, "Core", "Relational modelling, normalization, and SQL."),
                                            _course("DCIT 313", "Introduction to Artificial Intelligence", 3, "Core", "Search strategies, knowledge representation, and reasoning."),
                                        ], [
                                            _course("DCIT 302", "Human-Computer Interaction", 3, "Elective", "Usability principles and user-centered interface design."),
                                            _course("DCIT 304", "Research Methods", 3, "Core", "Academic research design and technical writing."),
                                            _course("DCIT 308", "Data Structures and Algorithms II", 3, "Core", "Advanced trees, graph algorithms, and complexity analysis."),
                                            _course("DCIT 318", "Programming II", 3, "Core", "Advanced programming paradigms and software design."),
                                        ]),
                                        ("Level 400", [
                                            _course("DCIT 400", "Project / Long Essay", 6, "Core", "Independent final-year research and software capstone."),
                                            _course("DCIT 401", "Social, Legal, Ethical, and Professional Issues", 3, "Core", "Computing ethics, intellectual property, and privacy."),
                                            _course("DCIT 415", "Advanced Software Engineering", 3, "Elective", "Software architecture, design patterns, and quality assurance."),
                                        ], [
                                            _course("DCIT 409", "Digital Forensics and Cyber Security", 3, "Elective", "Incident response, forensic analysis, and cyber defense."),
                                            _course("DCIT 418", "Systems and Network Security", 3, "Core", "Cryptography, authentication, and network defense."),
                                            _course("DCIT 419", "Agile Methods", 3, "Elective", "Iterative delivery, Scrum, and continuous integration."),
                                        ]),
                                    ]),
                                    _programme("BSc Information Technology", [
                                        ("Level 100", [
                                            _course("DCIT 101", "Introduction to Computer Science", 3, "Core", "Foundations of computing and information systems."),
                                            _course("DCIT 103", "Office Productivity Tools", 3, "Core", "Productivity software and workplace digital tools."),
                                            _course("DCIT 105", "Mathematics for IT Professionals", 3, "Core", "Discrete math, logic, and quantitative reasoning for IT."),
                                        ], [
                                            _course("DCIT 102", "Computer Hardware Fundamentals and Circuits", 3, "Core", "PC hardware components and digital circuits."),
                                            _course("DCIT 104", "Programming Fundamentals", 3, "Core", "Problem solving and introductory programming."),
                                        ]),
                                        ("Level 200", [
                                            _course("DCIT 201", "Programming I", 3, "Core", "Object-oriented programming foundations."),
                                            _course("DCIT 205", "Multimedia and Web Design", 3, "Core", "Web standards, responsive design, and multimedia."),
                                            _course("DCIT 209", "E-Business Architectures", 3, "Core", "Digital commerce platforms and enterprise architectures."),
                                        ], [
                                            _course("DCIT 202", "Mobile Application Development", 3, "Core", "Designing and building mobile applications."),
                                            _course("DCIT 204", "Data Structures and Algorithms I", 3, "Core", "Core data structures and algorithmic problem solving."),
                                            _course("DCIT 206", "System Administration", 3, "Core", "Managing Linux/Windows servers, users, and services."),
                                        ]),
                                        ("Level 300", [
                                            _course("DCIT 301", "Operating Systems", 3, "Core", "Operating system internals and resource management."),
                                            _course("DCIT 303", "Computer Networks", 3, "Core", "TCP/IP networking, switching, and routing."),
                                            _course("DCIT 305", "Database Fundamentals", 3, "Core", "Database design, ER modelling, and SQL."),
                                            _course("DCIT 317", "IT Project Management", 3, "Core", "Project scheduling, budgeting, and risk management."),
                                        ], [
                                            _course("DCIT 302", "Human-Computer Interaction", 3, "Core", "Interface evaluation and accessible UX design."),
                                            _course("DCIT 312", "Information Security Management", 3, "Core", "Security governance, risk, and compliance."),
                                            _course("DCIT 322", "Database Management and Administration", 3, "Elective", "Query tuning, backup, recovery, and DB security."),
                                        ]),
                                        ("Level 400", [
                                            _course("DCIT 400", "Project / Long Essay", 6, "Core", "Final-year applied IT capstone project."),
                                            _course("DCIT 401", "Social, Legal, Ethical, and Professional Issues", 3, "Core", "Professional ethics and IT governance."),
                                            _course("DCIT 402", "Management Principles in Computing", 3, "Core", "IT leadership and organizational management."),
                                        ], [
                                            _course("DCIT 409", "Digital Forensics and Cyber Security", 3, "Elective", "Digital evidence acquisition and cyber security."),
                                            _course("DCIT 418", "Systems and Network Security", 3, "Core", "Securing enterprise networks and hosts."),
                                            _course("DCIT 428", "Wireless Systems and Networks", 3, "Elective", "Wireless protocols, cellular, and mobile networks."),
                                        ]),
                                    ]),
                                ],
                            },
                        ],
                    },
                ],
            },
        ],
    },
    {
        "name": "Kwame Nkrumah University of Science and Technology",
        "node_type": "university",
        "children": [
            {
                "name": "College of Science",
                "node_type": "college",
                "children": [
                    {
                        "name": "Faculty of Physical and Computational Sciences",
                        "node_type": "faculty",
                        "children": [
                            {
                                "name": "Department of Computer Science",
                                "node_type": "department",
                                "children": [
                                    _programme("BSc Computer Science", [
                                        ("Level 100", [
                                            _course("CSM 151", "Information Technology I", 3, "Core", "Data storage, computer architecture, and IT fundamentals."),
                                            _course("CSM 157", "Introduction to Structured Program Design", 3, "Core", "Algorithmic thinking and structured programming."),
                                            _course("MATH 163", "Discrete Mathematics I", 3, "Core", "Sets, logic, relations, and proof techniques."),
                                        ], [
                                            _course("CSM 152", "Information Technology II", 3, "Core", "Computer hardware systems and introductory networking."),
                                            _course("CSM 158", "Programming with C", 3, "Core", "Pointers, arrays, functions, and memory management in C."),
                                            _course("MATH 164", "Discrete Mathematics II", 3, "Core", "Combinatorics, recurrence relations, and graph basics."),
                                        ]),
                                        ("Level 200", [
                                            _course("CSM 281", "Object-Oriented Programming with Java", 3, "Core", "Classes, inheritance, polymorphism, and Java APIs."),
                                            _course("CSM 251", "Computer Organization and Architecture", 3, "Core", "Digital logic, assembly language, and processor design."),
                                            _course("CSM 255", "Database Management Systems", 3, "Core", "Relational database design and SQL querying."),
                                        ], [
                                            _course("CSM 262", "Introduction to Operating Systems", 3, "Core", "Processes, threads, synchronization, and memory."),
                                            _course("CSM 264", "Systems Analysis and Design", 3, "Core", "Requirement gathering, UML modelling, and system design."),
                                            _course("CSM 266", "Web Technologies", 3, "Core", "Client-server web applications and modern frameworks."),
                                        ]),
                                        ("Level 300", [
                                            _course("CSM 387", "Data Structures I", 3, "Core", "Arrays, linked lists, stacks, queues, trees, and sorting."),
                                            _course("CSM 351", "Software Engineering", 3, "Core", "Software architecture, testing, and project lifecycle."),
                                            _course("CSM 353", "Computer Networks and Data Communications", 3, "Core", "OSI/TCP-IP models, routing, and network protocols."),
                                        ], [
                                            _course("CSM 388", "Design and Analysis of Algorithms", 3, "Core", "Greedy, divide-and-conquer, dynamic programming, and graphs."),
                                            _course("CSM 392", "Human-Computer Interaction", 3, "Elective", "Interaction design, prototyping, and usability testing."),
                                            _course("CSM 394", "Mobile Application Development", 3, "Elective", "Cross-platform and native mobile engineering."),
                                        ]),
                                        ("Level 400", [
                                            _course("CSM 477", "Data Communications", 3, "Core", "Signal transmission, multiplexing, and error control."),
                                            _course("CSM 481", "Information Systems I", 3, "Core", "Enterprise information systems and decision support."),
                                            _course("CSM 483", "Operating Systems", 3, "Core", "Advanced OS kernels, virtual memory, and distributed OS."),
                                            _course("CSM 489", "Project I", 3, "Core", "Final-year research proposal and system design."),
                                            _course("CSM 491", "Graph Theory and Its Applications", 3, "Elective", "Trees, network flows, and graph algorithms."),
                                        ], [
                                            _course("CSM 478", "Computer Networks", 3, "Core", "Advanced network security and enterprise routing."),
                                            _course("CSM 484", "Introduction to Compilers", 3, "Core", "Lexical analysis, parsing, and code generation."),
                                            _course("CSM 490", "Project II", 3, "Core", "Final-year software implementation and defense."),
                                            _course("CSM 494", "Computer Security", 3, "Core", "System security, cryptography, and access control."),
                                        ]),
                                    ]),
                                    _programme("BSc Information Technology", [
                                        ("Level 100", [
                                            _course("IT 151", "Information Technology I", 3, "Core", "Foundations of computing and digital systems."),
                                            _course("IT 157", "Structured Program Design", 3, "Core", "Programming logic and problem decomposition."),
                                        ], [
                                            _course("IT 158", "Introduction to Web Development", 3, "Core", "HTML, CSS, and client-side scripting."),
                                            _course("IT 160", "Computer Hardware and Maintenance", 3, "Core", "Hardware assembly, troubleshooting, and diagnostics."),
                                        ]),
                                        ("Level 200", [
                                            _course("IT 281", "Object-Oriented Programming", 3, "Core", "OOP principles with Java."),
                                            _course("IT 255", "Database Systems", 3, "Core", "Relational databases, normalization, and SQL."),
                                        ], [
                                            _course("IT 264", "Systems Analysis and Design", 3, "Core", "Information systems modelling and specification."),
                                            _course("IT 287", "Data Structures and Algorithms", 3, "Core", "Lists, trees, hashing, and sorting algorithms."),
                                        ]),
                                        ("Level 300", [
                                            _course("IT 353", "Computer Networks", 3, "Core", "LAN/WAN administration and network protocols."),
                                            _course("IT 362", "Operating Systems Administration", 3, "Core", "Linux/Windows server administration and scripting."),
                                        ], [
                                            _course("IT 374", "IT Project Management", 3, "Core", "Agile and waterfall project delivery for IT."),
                                            _course("IT 394", "Mobile Application Development", 3, "Elective", "Mobile UI and API integration."),
                                        ]),
                                        ("Level 400", [
                                            _course("IT 489", "Final Year Project I", 3, "Core", "Capstone project design and literature review."),
                                            _course("IT 494", "Information Security and Audit", 3, "Core", "Cybersecurity controls and IT auditing."),
                                        ], [
                                            _course("IT 490", "Final Year Project II", 3, "Core", "Capstone implementation and defense."),
                                            _course("IT 496", "Cloud Computing and Virtualization", 3, "Elective", "Cloud infrastructure, containers, and deployment."),
                                        ]),
                                    ]),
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
                                    _programme("BSc Computer Science", [
                                        ("Level 100", [
                                            _course("CSC 101", "Fundamentals of Computing", 3, "Core", "Computer systems, binary logic, and problem solving."),
                                            _course("CSC 103", "Introduction to Programming", 3, "Core", "Structured programming fundamentals."),
                                        ], [
                                            _course("CSC 102", "Discrete Structures", 3, "Core", "Logic, sets, functions, and combinatorics."),
                                            _course("CSC 104", "Procedural Programming", 3, "Core", "Functions, arrays, and file handling."),
                                        ]),
                                        ("Level 200", [
                                            _course("CSC 201", "Data Structures and Algorithms", 3, "Core", "Lists, stacks, queues, trees, and algorithm analysis."),
                                            _course("CSC 203", "Computer Organization and Architecture", 3, "Core", "Processor design, memory, and assembly."),
                                            _course("CSC 205", "Object-Oriented Programming", 3, "Core", "OOP design using Java/C++."),
                                        ], [
                                            _course("CSC 202", "Operating System Concepts", 3, "Core", "Process scheduling, memory, and storage management."),
                                            _course("CSC 204", "Database Management Systems", 3, "Core", "Relational algebra, ER modelling, and SQL."),
                                            _course("CSC 206", "Data Communications and Networks I", 3, "Core", "Network topologies, OSI model, and TCP/IP."),
                                        ]),
                                        ("Level 300", [
                                            _course("CSC 301", "Software Engineering", 3, "Core", "Software design, testing, and maintenance."),
                                            _course("CSC 303", "Advanced Computer Networks", 3, "Core", "Routing protocols, switching, and network services."),
                                        ], [
                                            _course("CSC 302", "Human-Computer Interaction", 3, "Elective", "Interface design and usability evaluation."),
                                            _course("CSC 304", "Distributed Systems and Cloud Computing", 3, "Core", "Distributed architectures and cloud services."),
                                        ]),
                                        ("Level 400", [
                                            _course("CSC 401", "CS Capstone Project I", 3, "Core", "Research proposal and architecture."),
                                            _course("CSC 403", "Information Assurance and Security", 3, "Core", "Cryptography and secure systems."),
                                        ], [
                                            _course("CSC 402", "CS Capstone Project II", 3, "Core", "Implementation and thesis defense."),
                                            _course("CSC 404", "Artificial Intelligence", 3, "Elective", "Search, machine learning basics, and intelligent agents."),
                                        ]),
                                    ]),
                                    _programme("BSc Information Technology", [
                                        ("Level 100", [
                                            _course("INF 101", "Introduction to Information Technology", 3, "Core", "Computer hardware, software systems, and digital literacy."),
                                            _course("INF 103", "Basic Programming Concepts", 3, "Core", "Introduction to Python/C programming."),
                                        ], [
                                            _course("INF 102", "Digital Electronics", 3, "Core", "Logic gates and digital circuits."),
                                            _course("INF 104", "Web Authoring Fundamentals", 3, "Core", "HTML, CSS, and accessible web pages."),
                                        ]),
                                        ("Level 200", [
                                            _course("INF 201", "Data Structures and Algorithms", 3, "Core", "Trees, stacks, queues, hashing, and sorting."),
                                            _course("INF 203", "Object-Oriented Programming", 3, "Core", "Classes, inheritance, and GUI programming."),
                                        ], [
                                            _course("INF 202", "Systems Analysis and Design", 3, "Core", "SDLC, DFDs, and UML system modelling."),
                                            _course("INF 204", "Database Concepts and Design", 3, "Core", "Relational database implementation with SQL."),
                                        ]),
                                        ("Level 300", [
                                            _course("INF 301", "Mobile Application Development", 3, "Core", "Android/cross-platform mobile app development."),
                                            _course("INF 303", "Information Assurance and Security", 3, "Core", "Network security, policies, and cryptography."),
                                        ], [
                                            _course("INF 302", "Enterprise Application Development", 3, "Core", "Full-stack web and API engineering."),
                                            _course("INF 304", "IT Audit and Control", 3, "Elective", "IT governance, compliance, and risk auditing."),
                                        ]),
                                        ("Level 400", [
                                            _course("INF 401", "IT Capstone Project I", 3, "Core", "Applied IT project design."),
                                            _course("INF 403", "Entrepreneurship for IT Professionals", 3, "Core", "Tech ventures, product strategy, and ethics."),
                                        ], [
                                            _course("INF 402", "IT Capstone Project II", 3, "Core", "Capstone implementation and defense."),
                                            _course("INF 404", "Network Administration", 3, "Elective", "Enterprise network configuration and monitoring."),
                                        ]),
                                    ]),
                                ],
                            },
                        ],
                    },
                ],
            },
        ],
    },
    {
        "name": "Ashesi University",
        "node_type": "university",
        "children": [
            {
                "name": "Department of Computer Science and Information Systems",
                "node_type": "department",
                "children": [
                    _programme("BSc Computer Science", [
                        ("Level 100", [
                            _course("CS 111", "Introduction to Computing and Information Systems", 3, "Core", "Computational thinking, systems overview, and problem solving."),
                            _course("MATH 141", "Calculus I", 3, "Core", "Limits, derivatives, and foundational calculus."),
                        ], [
                            _course("CS 112", "Computer Programming for CS", 3, "Core", "Core programming paradigms and software design."),
                            _course("MATH 152", "Discrete Structures and Theory", 3, "Core", "Logic, proofs, sets, and graph fundamentals."),
                        ]),
                        ("Level 200", [
                            _course("CS 212", "Computer Programming for CS", 3, "Core", "Structured software development and abstraction."),
                            _course("CS 221", "Digital Systems Design", 3, "Core", "Boolean logic, circuits, and hardware design."),
                        ], [
                            _course("CS 222", "Computer Organization and Architecture", 3, "Core", "Instruction sets, pipelining, and memory systems."),
                            _course("CS 241", "Software Engineering", 3, "Core", "Agile collaboration, testing, and system architecture."),
                        ]),
                        ("Level 300", [
                            _course("CS 313", "Intermediate Computer Programming", 3, "Core", "Advanced OOP, design patterns, concurrency, and C++/Java."),
                            _course("CS 323", "Database Management Systems", 3, "Core", "Relational and object-relational databases and file systems."),
                        ], [
                            _course("CS 331", "Operating Systems", 3, "Core", "Concurrency, scheduling, virtual memory, and file systems."),
                            _course("CS 341", "Web Technologies", 3, "Elective", "Full-stack web engineering and RESTful APIs."),
                        ]),
                        ("Level 400", [
                            _course("CS 422", "Data Structures and Algorithms", 3, "Core", "ADTs, trees, asymptotic analysis, hashing, and graph algorithms."),
                            _course("CS 431", "Networks and Distributed Computing", 3, "Core", "Network protocols, sockets, and distributed architectures."),
                            _course("CS 411", "Senior Capstone Project I", 3, "Core", "Thesis research and engineering design."),
                        ], [
                            _course("CS 412", "Senior Capstone Project II", 3, "Core", "Capstone implementation and defense."),
                            _course("CS 452", "Artificial Intelligence", 3, "Elective", "Search, probabilistic reasoning, and machine learning."),
                        ]),
                    ]),
                    _programme("BSc Management Information Systems", [
                        ("Level 100", [
                            _course("CS 111", "Introduction to Computing and Information Systems", 3, "Core", "IT literacy and organizational information systems."),
                        ], [
                            _course("CS 112", "Computer Programming I", 3, "Core", "Programming fundamentals for business systems."),
                        ]),
                        ("Level 200", [
                            _course("IS 211", "Information Systems Analysis and Design", 3, "Core", "Business process modelling and system requirements."),
                        ], [
                            _course("IS 222", "Web Development for Information Systems", 3, "Core", "Interactive web applications for organizations."),
                        ]),
                        ("Level 300", [
                            _course("CS 323", "Database Management Systems", 3, "Core", "Enterprise data modelling and SQL."),
                        ], [
                            _course("IS 332", "IT Project Management", 3, "Core", "Managing software and IT delivery."),
                        ]),
                        ("Level 400", [
                            _course("IS 411", "Enterprise Systems and Strategy", 3, "Core", "ERP, governance, and digital transformation."),
                        ], [
                            _course("IS 412", "Senior Capstone Project", 3, "Core", "Applied MIS capstone project."),
                        ]),
                    ]),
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
    help = "Seed Ghanaian universities (UG, KNUST, UCC, Ashesi) with CS & IT programmes via NaryTree validation."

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
