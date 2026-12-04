# Un compte désactivé n'est jamais effacé

Quand un salarié part, son compte est désactivé, jamais supprimé : ses
pointages sont un document de travail, et un relevé de paie doit pouvoir
expliquer une heure de l'an dernier. La suppression d'un compte n'existe donc
pas dans l'application.

La règle inverse s'applique aux pointages : un pointage faux — un double
scan, une erreur de tap — est supprimé, parce que ce n'est pas une trace de
travail mais une erreur de saisie. Supprimer un compte pour se débarrasser de
ses heures serait, lui, une falsification.

## Révision — 4 décembre 2026

Le responsable doit pouvoir supprimer un employé quand il le décide (compte
de test, départ dont le relevé n'a plus d'usage). La suppression d'un compte
qui a des pointages existe donc, mais en deux temps délibérés : le compte est
d'abord **désactivé**, puis supprimé depuis sa fiche en **tapant son nom** ;
ses pointages partent avec lui. Le serveur refuse la suppression d'un compte
actif qui a des pointages (`employees.remove`). Exporter le relevé avant reste
la responsabilité du responsable — le droit du travail impose de conserver
les décomptes d'heures.
