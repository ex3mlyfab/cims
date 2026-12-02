import { Form, Head, Link, router, usePage } from '@inertiajs/react';
import UserController from '@/actions/App/Http/Controllers/Admin/UserController';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { create as createUser, edit as editUser, index } from '@/routes/users';
import type { UsersIndexProps } from '@/types/user';
import { useState } from 'react';

/**
 * CIMA-042: user management list. Users are never hard-deleted —
 * deactivation preserves audit history (ADR-004, security rule 10).
 */
export default function UsersIndex({
    users,
    query = '',
    filters = { role: '', status: 'all' },
    pagination,
}: UsersIndexProps) {
    const { permissions = [] } = usePage().props;

    const can = {
        update: permissions.includes('users.update'),
        deactivate: permissions.includes('users.deactivate'),
        resetPassword: permissions.includes('users.reset-password'),
    };

    const [search, setSearch] = useState(query);
    const [roleFilter, setRoleFilter] = useState(filters.role);
    const [statusFilter, setStatusFilter] = useState(filters.status);

    const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const params: Record<string, string> = {};

        const q = search.trim();
        if (q) params.q = q;

        if (roleFilter) params.role = roleFilter;
        if (statusFilter !== 'all') params.status = statusFilter;

        router.get(index.url(), params, { preserveState: true });
    };

    return (
        <>
            <Head title="User management" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="User management"
                        description="Create accounts, assign roles, deactivate without losing audit history"
                    />
                    <Button asChild data-test="create-user">
                        <Link href={createUser()}>New user</Link>
                    </Button>
                </div>

                <form onSubmit={submitSearch} className="rounded-lg border bg-card p-4">
                    <div className="grid gap-3 md:grid-cols-4">
                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-medium">Search</label>
                            <Input
                                name="q"
                                defaultValue={query}
                                placeholder="Name, username or email…"
                            />
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-medium">Role</label>
                            <select
                                name="role"
                                defaultValue={roleFilter}
                                className="w-full rounded-md border border-input bg-background px-3 py-2"
                            >
                                <option value="">All roles</option>
                                <option value="super admin">Super admin</option>
                                <option value="hospital administrator">
                                    Hospital administrator
                                </option>
                                <option value="ward manager">Ward manager</option>
                                <option value="nurse">Nurse</option>
                                <option value="records officer">Records officer</option>
                            </select>
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-medium">Status</label>
                            <select
                                name="status"
                                defaultValue={statusFilter}
                                className="w-full rounded-md border border-input bg-background px-3 py-2"
                            >
                                <option value="all">All</option>
                                <option value="active">Active</option>
                                <option value="deactivated">Deactivated</option>
                            </select>
                        </div>
                        <div className="flex items-end gap-2">
                            <Button type="submit" variant="secondary">
                                Filter
                            </Button>
                            {(query || roleFilter || statusFilter !== 'all') && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => router.get(index.url())}
                                >
                                    Reset
                                </Button>
                            )}
                        </div>
                    </div>
                </form>

                <div className="rounded-lg border border-border bg-card">
                    {users.length === 0 ? (
                        <p className="p-4 text-sm text-muted-foreground">
                            No users match the current filters.
                        </p>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Username</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead className="w-48">Roles</TableHead>
                                    <TableHead className="w-48">Wards</TableHead>
                                    <TableHead className="w-28">Status</TableHead>
                                    <TableHead className="w-56 text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell className="max-w-48 truncate font-medium">
                                            {user.name}
                                        </TableCell>
                                        <TableCell className="font-mono text-xs">
                                            {user.username}
                                        </TableCell>
                                        <TableCell className="max-w-56 truncate">
                                            {user.email ?? (
                                                <span className="text-xs text-muted-foreground">
                                                    —
                                                </span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {user.roles.map((role) => (
                                                    <Badge
                                                        key={role}
                                                        variant="secondary"
                                                        className="font-mono text-[10px]"
                                                    >
                                                        {role}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </TableCell>
                                        <TableCell
                                            data-test={`user-wards-${user.username}`}
                                        >
                                            {user.wards && user.wards.length > 0 ? (
                                                <div className="flex flex-wrap gap-1">
                                                    {user.wards.map((ward) => (
                                                        <Badge
                                                            key={ward}
                                                            variant="outline"
                                                            className="text-[10px]"
                                                        >
                                                            {ward}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">
                                                    —
                                                </span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {user.deactivated ? (
                                                <Badge
                                                    variant="outline"
                                                    className="text-muted-foreground"
                                                    data-test="user-status-deactivated"
                                                >
                                                    deactivated
                                                </Badge>
                                            ) : (
                                                <Badge
                                                    variant="default"
                                                    data-test="user-status-active"
                                                >
                                                    active
                                                </Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-1">
                                                {can.update && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        asChild
                                                    >
                                                        <Link
                                                            href={editUser(user.id)}
                                                            data-test={`edit-user-${user.username}`}
                                                        >
                                                            Edit
                                                        </Link>
                                                    </Button>
                                                )}
                                                {can.resetPassword &&
                                                    user.email && (
                                                        <Form
                                                            {...UserController.sendResetLink.form(
                                                                { user: user.id },
                                                            )}
                                                            options={{
                                                                preserveScroll: true,
                                                            }}
                                                            data-test={`reset-user-${user.username}`}
                                                        >
                                                            {({ processing }) => (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    disabled={
                                                                        processing
                                                                    }
                                                                >
                                                                    Reset link
                                                                </Button>
                                                            )}
                                                        </Form>
                                                    )}
                                                {can.deactivate &&
                                                    (user.deactivated ? (
                                                        <Form
                                                            {...UserController.reactivate.form(
                                                                { user: user.id },
                                                            )}
                                                            options={{
                                                                preserveScroll: true,
                                                            }}
                                                            data-test={`reactivate-user-${user.username}`}
                                                        >
                                                            {({ processing }) => (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    disabled={
                                                                        processing
                                                                    }
                                                                >
                                                                    Reactivate
                                                                </Button>
                                                            )}
                                                        </Form>
                                                    ) : (
                                                        <Form
                                                            {...UserController.deactivate.form(
                                                                { user: user.id },
                                                            )}
                                                            options={{
                                                                preserveScroll: true,
                                                            }}
                                                            data-test={`deactivate-user-${user.username}`}
                                                        >
                                                            {({ processing }) => (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    disabled={
                                                                        processing
                                                                    }
                                                                    className="text-destructive hover:text-destructive"
                                                                >
                                                                    Deactivate
                                                                </Button>
                                                            )}
                                                        </Form>
                                                    ))}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </div>

                {pagination && pagination.last_page > 1 && (
                    <div className="flex flex-wrap items-center gap-2">
                        {pagination.links.map((link, index) => (
                            <Button
                                key={`${link.label}-${index}`}
                                type="button"
                                size="sm"
                                variant={link.active ? 'default' : 'outline'}
                                onClick={() => {
                                    if (link.url) {
                                        const url = new URL(
                                            link.url,
                                            window.location.origin,
                                        );
                                        router.get(url.pathname + url.search, {});
                                    }
                                }}
                                disabled={!link.url}
                                className={link.active ? 'pointer-events-none' : ''}
                            >
                                {link.label.replace('&laquo;', '').replace('&raquo;', '')}
                            </Button>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

UsersIndex.layout = {
    breadcrumbs: [
        {
            title: 'User management',
            href: index(),
        },
    ],
};
