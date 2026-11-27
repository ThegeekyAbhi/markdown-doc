import { WorkspaceService } from './workspace.service';
import { UserRole } from '../../../common/helpers/types/permission';

const workspaceId = 'workspace-1';
const userId = 'user-1';
const authUser = { id: 'admin-1', role: UserRole.ADMIN } as any;

function buildService() {
  const trx = {
    deleteFrom: jest.fn(() => ({
      where: jest.fn(() => ({ execute: jest.fn() })),
    })),
  };
  const db = {
    transaction: () => ({ execute: (cb: (t: any) => any) => cb(trx) }),
  };
  const workspaceRepo = {
    findById: jest.fn().mockResolvedValue({ id: workspaceId }),
  };
  const userRepo = {
    findById: jest.fn().mockResolvedValue({
      id: userId,
      role: UserRole.MEMBER,
      deactivatedAt: null,
      deletedAt: null,
    }),
    updateUser: jest.fn(),
  };
  const repoDeletingByUser = () => ({
    deleteByUserAndWorkspace: jest.fn(),
  });
  const userSessionRepo = {
    revokeByUserId: jest.fn(),
    deleteByUserId: jest.fn(),
  };
  const wsService = { disconnectUser: jest.fn() };
  const eventEmitter = { emitAsync: jest.fn() };
  const integrationConnectionRepo = { deleteUserConnections: jest.fn() };

  const service = new WorkspaceService(
    workspaceRepo as any,
    {} as any,
    {} as any,
    {} as any,
    {} as any,
    userRepo as any,
    {} as any,
    {} as any,
    {} as any,
    {} as any,
    {} as any,
    repoDeletingByUser() as any,
    repoDeletingByUser() as any,
    db as any,
    { add: jest.fn() } as any,
    {} as any,
    {} as any,
    { log: jest.fn() } as any,
    userSessionRepo as any,
    integrationConnectionRepo as any,
    wsService as any,
    { recheckAccess: jest.fn() } as any,
    eventEmitter as any,
  );

  return {
    service,
    trx,
    integrationConnectionRepo,
    userRepo,
    userSessionRepo,
    wsService,
    eventEmitter,
  };
}

describe('WorkspaceService user offboarding', () => {
  it('deletes personal integration connections on deactivation', async () => {
    const { service, trx, integrationConnectionRepo } = buildService();

    await service.deactivateUser(authUser, userId, workspaceId);

    expect(integrationConnectionRepo.deleteUserConnections).toHaveBeenCalledWith(
      userId,
      trx,
    );
  });

  it('deletes personal integration connections on deletion', async () => {
    const { service, trx, integrationConnectionRepo } = buildService();

    await service.deleteUser(authUser, userId, workspaceId);

    expect(integrationConnectionRepo.deleteUserConnections).toHaveBeenCalledWith(
      userId,
      trx,
    );
  });
});

describe('WorkspaceService.resetMemberPassword', () => {
  const dto = { userId, newPassword: 'new-password-123' };

  it('updates the password hash and logs the member out', async () => {
    const { service, userRepo, userSessionRepo, wsService, eventEmitter } =
      buildService();

    await service.resetMemberPassword(authUser, dto, workspaceId);

    const [update, updatedUserId, updatedWorkspaceId] =
      userRepo.updateUser.mock.calls[0];
    expect(updatedUserId).toBe(userId);
    expect(updatedWorkspaceId).toBe(workspaceId);
    expect(update.password).toBeDefined();
    expect(update.password).not.toBe(dto.newPassword);
    expect(update.hasGeneratedPassword).toBe(false);
    expect(userSessionRepo.deleteByUserId).toHaveBeenCalledWith(
      userId,
      workspaceId,
    );
    expect(wsService.disconnectUser).toHaveBeenCalledWith(userId);
    expect(eventEmitter.emitAsync).toHaveBeenCalled();
  });

  it('rejects resetting your own password', async () => {
    const { service, userRepo } = buildService();

    await expect(
      service.resetMemberPassword(
        authUser,
        { ...dto, userId: authUser.id },
        workspaceId,
      ),
    ).rejects.toThrow();
    expect(userRepo.updateUser).not.toHaveBeenCalled();
  });

  it('rejects an admin resetting an owner', async () => {
    const { service, userRepo } = buildService();
    userRepo.findById.mockResolvedValueOnce({
      id: userId,
      role: UserRole.OWNER,
      deactivatedAt: null,
      deletedAt: null,
    });

    await expect(
      service.resetMemberPassword(authUser, dto, workspaceId),
    ).rejects.toThrow();
    expect(userRepo.updateUser).not.toHaveBeenCalled();
  });

  it('rejects deactivated members', async () => {
    const { service, userRepo } = buildService();
    userRepo.findById.mockResolvedValueOnce({
      id: userId,
      role: UserRole.MEMBER,
      deactivatedAt: new Date(),
      deletedAt: null,
    });

    await expect(
      service.resetMemberPassword(authUser, dto, workspaceId),
    ).rejects.toThrow();
    expect(userRepo.updateUser).not.toHaveBeenCalled();
  });
});
