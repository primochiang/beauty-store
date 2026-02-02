import { Route, Switch } from 'wouter';
import { Toaster } from '@/components/ui/sonner';
import StoreLayout from '@/pages/StoreLayout';
import Dashboard from '@/pages/Dashboard';
import Orders from '@/pages/Orders';
import Customers from '@/pages/Customers';

function App() {
  return (
    <>
      <StoreLayout>
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/orders" component={Orders} />
          <Route path="/customers" component={Customers} />
          <Route>
            <div className="text-center py-12">
              <h1 className="text-2xl font-bold">404 - 頁面不存在</h1>
              <p className="text-muted-foreground mt-2">找不到您要的頁面</p>
            </div>
          </Route>
        </Switch>
      </StoreLayout>
      <Toaster />
    </>
  );
}

export default App;
