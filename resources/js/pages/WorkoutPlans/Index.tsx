import DeleteDialog from '@/components/shared/delete-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { SharedData, WorkoutPlanListItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { MoreHorizontal, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useDebounce } from 'use-debounce';

interface PaginatedPlans {
    data: WorkoutPlanListItem[];
    current_page: number;
    last_page: number;
    total: number;
}

interface Props {
    plans: PaginatedPlans;
    filters: {
        search: string;
        assignment: 'all' | 'assigned' | 'templates';
    };
}

export default function Index({ plans, filters }: Props) {
    const { auth } = usePage<SharedData>().props;
    const [search, setSearch] = useState(filters.search);
    const [assignment, setAssignment] = useState(filters.assignment);
    const [deletePlan, setDeletePlan] = useState<WorkoutPlanListItem | null>(
        null,
    );
    const [debouncedSearch] = useDebounce(search, 400);

    const canCreate = auth.permissions.includes('create_workouts');
    const canEdit = auth.permissions.includes('edit_workouts');
    const canDelete = auth.permissions.includes('delete_workouts');

    useEffect(() => {
        router.get(
            '/workout-plans',
            {
                search: debouncedSearch || undefined,
                assignment: assignment === 'all' ? undefined : assignment,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }, [debouncedSearch, assignment]);

    const changePage = (page: number) => {
        router.get(
            '/workout-plans',
            {
                page,
                search: search || undefined,
                assignment: assignment === 'all' ? undefined : assignment,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const duplicatePlan = (plan: WorkoutPlanListItem) => {
        router.post(
            `/workout-plans/${plan.id}/duplicate`,
            {},
            {
                onSuccess: () => toast.success('Workout plan duplicated'),
                onError: () => toast.error('Failed to duplicate workout plan'),
            },
        );
    };

    return (
        <AppLayout>
            <Head title="Workout plans" />
            <div className="container mx-auto space-y-6 p-4 md:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold md:text-3xl">
                            Workout plans
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Build and assign weekly training plans.
                        </p>
                    </div>
                    {canCreate && (
                        <Button asChild>
                            <Link href="/workout-plans/create">
                                <Plus className="mr-2 size-4" />
                                Create plan
                            </Link>
                        </Button>
                    )}
                </div>

                <Card>
                    <CardContent className="space-y-4 pt-6">
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <Input
                                aria-label="Search workout plans"
                                className="sm:max-w-sm"
                                onChange={(event) =>
                                    setSearch(event.currentTarget.value)
                                }
                                placeholder="Search plans or members..."
                                value={search}
                            />
                            <Select
                                value={assignment}
                                onValueChange={(
                                    value: 'all' | 'assigned' | 'templates',
                                ) => setAssignment(value)}
                            >
                                <SelectTrigger
                                    aria-label="Filter by assignment"
                                    className="sm:w-48"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All plans
                                    </SelectItem>
                                    <SelectItem value="assigned">
                                        Assigned
                                    </SelectItem>
                                    <SelectItem value="templates">
                                        Templates
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Plan name</TableHead>
                                    <TableHead>Member</TableHead>
                                    <TableHead>Workout days</TableHead>
                                    <TableHead>Start date</TableHead>
                                    <TableHead>Last updated</TableHead>
                                    <TableHead>
                                        <span className="sr-only">Actions</span>
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {plans.data.map((plan) => (
                                    <TableRow key={plan.id}>
                                        <TableCell className="font-medium">
                                            {plan.name}
                                        </TableCell>
                                        <TableCell>
                                            {plan.member ? (
                                                plan.member.name
                                            ) : (
                                                <Badge variant="outline">
                                                    Template
                                                </Badge>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {plan.workout_days_count}
                                        </TableCell>
                                        <TableCell>
                                            {plan.starts_on || '—'}
                                        </TableCell>
                                        <TableCell>
                                            {new Date(
                                                plan.updated_at,
                                            ).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {(canEdit ||
                                                canCreate ||
                                                canDelete) && (
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        asChild
                                                    >
                                                        <Button
                                                            aria-label={`Actions for ${plan.name}`}
                                                            size="icon"
                                                            variant="ghost"
                                                        >
                                                            <MoreHorizontal className="size-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        {canEdit && (
                                                            <DropdownMenuItem
                                                                asChild
                                                            >
                                                                <Link
                                                                    href={`/workout-plans/${plan.id}/edit`}
                                                                >
                                                                    Edit
                                                                </Link>
                                                            </DropdownMenuItem>
                                                        )}
                                                        {canCreate && (
                                                            <DropdownMenuItem
                                                                onSelect={() =>
                                                                    duplicatePlan(
                                                                        plan,
                                                                    )
                                                                }
                                                            >
                                                                Duplicate
                                                            </DropdownMenuItem>
                                                        )}
                                                        {canDelete && (
                                                            <DropdownMenuItem
                                                                className="text-destructive focus:text-destructive"
                                                                onSelect={() =>
                                                                    setDeletePlan(
                                                                        plan,
                                                                    )
                                                                }
                                                            >
                                                                Delete
                                                            </DropdownMenuItem>
                                                        )}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {plans.data.length === 0 && (
                                    <TableRow>
                                        <TableCell
                                            className="py-10 text-center text-muted-foreground"
                                            colSpan={6}
                                        >
                                            No workout plans found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>

                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                                {plans.total} plans
                            </p>
                            <Pagination>
                                <PaginationContent>
                                    <PaginationItem>
                                        <PaginationPrevious
                                            aria-disabled={
                                                plans.current_page <= 1
                                            }
                                            className={
                                                plans.current_page <= 1
                                                    ? 'pointer-events-none opacity-50'
                                                    : 'cursor-pointer'
                                            }
                                            onClick={() =>
                                                changePage(
                                                    plans.current_page - 1,
                                                )
                                            }
                                        />
                                    </PaginationItem>
                                    <PaginationItem>
                                        <span className="px-3 text-sm text-muted-foreground">
                                            Page {plans.current_page} of{' '}
                                            {plans.last_page}
                                        </span>
                                    </PaginationItem>
                                    <PaginationItem>
                                        <PaginationNext
                                            aria-disabled={
                                                plans.current_page >=
                                                plans.last_page
                                            }
                                            className={
                                                plans.current_page >=
                                                plans.last_page
                                                    ? 'pointer-events-none opacity-50'
                                                    : 'cursor-pointer'
                                            }
                                            onClick={() =>
                                                changePage(
                                                    plans.current_page + 1,
                                                )
                                            }
                                        />
                                    </PaginationItem>
                                </PaginationContent>
                            </Pagination>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {deletePlan && (
                <DeleteDialog
                    open
                    onOpenChange={(open) => !open && setDeletePlan(null)}
                    itemName={deletePlan.name}
                    entityType="Workout plan"
                    route={`/workout-plans/${deletePlan.id}`}
                />
            )}
        </AppLayout>
    );
}
