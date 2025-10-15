
import java.util.Stack;

public class AC {

    public static void main(String[] args) {
        int asteroids[] = {-2,-1,1,2};
        Stack<Integer> stack = new Stack<>();
        for (int i = 0; i < asteroids.length; i++) {
            while (!stack.empty() && asteroids[i] < 0 && stack.peek()>0 && Math.abs(asteroids[i]) > stack.peek()) {
                stack.pop();
            }
            if (!stack.empty() && asteroids[i] < 0 && stack.peek()>0 && Math.abs(asteroids[i]) < stack.peek()) {

            } 
            else if (!stack.empty() && asteroids[i] < 0 && stack.peek()>0 && Math.abs(asteroids[i]) == stack.peek()) {
                stack.pop();
            }else {
                stack.push(asteroids[i]);

            }
        }
        int arr[] = new int[stack.size()];
        for (int i = arr.length - 1; i >= 0; i--) {
            arr[i] = stack.pop();
        }
        for (int num : arr) {
            System.out.print("\t" + num);
        }
        System.out.println();
    }
}
